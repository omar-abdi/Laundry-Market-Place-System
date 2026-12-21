import type { Request, Response } from "express";
import mongoose from "mongoose";
import OrderModel, { type OrderStatus } from "../OrderModel/order.ts";
import ServiceModel from "../ServiceModel/service.ts";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import UserModel from "../userModels/user.ts";
import OwnerModel from "../ownerModal/owner.ts";
import NotificationModel from "../NotificationModel/notification.ts";
import EmployeeModel from "../empolyee.modal/emp.modal.ts";

const isValidId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

const getOwnerLaundry = async (userId: string) => {
  const owner = await OwnerModel.findOne({ userId, status: "active" });
  if (!owner) return null;
  return LaundryModel.findOne({ ownerId: owner._id, status: "active" });
};

// Authenticated customers can create orders for public, active services.
export const createOrder = async (req: Request, res: Response): Promise<void> => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const { serviceId, quantity, scheduledAt, phone, address, notes } = req.body;
  if (!isValidId(serviceId)) {
    res.status(400).json({ message: "Valid service ID is required" });
    return;
  }
  if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
    res.status(400).json({ message: "Quantity must be a positive number" });
    return;
  }
  if (typeof scheduledAt !== "string" || !scheduledAt.trim()) {
    res.status(400).json({ message: "Pickup time is required" });
    return;
  }
  const pickupDate = new Date(scheduledAt);
  if (Number.isNaN(pickupDate.getTime()) || pickupDate <= new Date()) {
    res.status(400).json({ message: "Pickup time must be a future date and time" });
    return;
  }
  if (notes !== undefined && (typeof notes !== "string" || notes.length > 1000)) {
    res.status(400).json({ message: "Notes must be text up to 1000 characters" });
    return;
  }

  try {
    const [user, service] = await Promise.all([
      UserModel.findById(userId).select("username email phone address isActive"),
      ServiceModel.findOne({ _id: serviceId, status: "active" }),
    ]);
    if (!user || !user.isActive) {
      res.status(401).json({ message: "Active customer account required" });
      return;
    }
    if (!service) {
      res.status(404).json({ message: "Active service not found" });
      return;
    }

    const laundry = await LaundryModel.findOne({ _id: service.laundryId, status: "active" }).select("ownerId");
    if (!laundry) {
      res.status(404).json({ message: "Laundry is not available" });
      return;
    }

    const customerPhone = typeof phone === "string" ? phone.trim() : user.phone?.trim();
    const deliveryAddress = typeof address === "string" ? address.trim() : user.address?.trim();
    if (!customerPhone || !deliveryAddress) {
      res.status(400).json({ message: "Phone number and delivery address are required" });
      return;
    }

    if (service.priceType === "fixed" && quantity !== 1) {
      res.status(400).json({ message: "Fixed-price services require quantity 1" });
      return;
    }

    const order = await OrderModel.create({
      customerId: user._id,
      customerName: user.username,
      customerEmail: user.email,
      customerPhone,
      deliveryAddress,
      laundryId: service.laundryId,
      serviceId: service._id,
      serviceName: service.serviceName,
      ...(service.imageUrl ? { serviceImageUrl: service.imageUrl } : {}),
      ...(service.description ? { serviceDescription: service.description } : {}),
      price: service.price,
      priceType: service.priceType,
      quantity,
      totalPrice: Number((service.price * quantity).toFixed(2)),
      scheduledAt: pickupDate,
      ...(typeof notes === "string" && notes.trim() ? { notes: notes.trim() } : {}),
      status: "pending",
    });

    try {
      const owner = await OwnerModel.findOne({
        _id: laundry.ownerId,
        status: "active",
      }).select("userId");

      if (owner) {
        await NotificationModel.create({
          ownerUserId: owner.userId,
          laundryId: laundry._id,
          orderId: order._id,
          type: "new_order",
          title: "Dalab cusub ayaa yimid",
          message: `${order.customerName} ayaa dalbaday ${order.serviceName}.`,
        });
      }
    } catch (notificationError) {
      // Keep a successfully created order successful if notification storage is temporarily unavailable.
      console.error("Order created, but owner notification could not be saved:", notificationError);
    }

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    console.error("Failed to create order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// A customer can only see their own order history.
export const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const orders = await OrderModel.find({ customerId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    console.error("Failed to load customer orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Customer-ku wuxuu baajin karaa ama beddeli karaa pickup-ka order sugaya oo isaga leh.
export const updateMyOrder = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  const orderId = req.params.orderId;
  if (!isValidId(orderId)) {
    res.status(400).json({ message: "Invalid order ID" });
    return;
  }
  const { action, scheduledAt } = req.body;
  if (action !== "cancel" && action !== "reschedule") {
    res.status(400).json({ message: "Action must be cancel or reschedule" });
    return;
  }
  let pickupDate: Date | undefined;
  if (action === "reschedule") {
    if (typeof scheduledAt !== "string" || !scheduledAt.trim()) {
      res.status(400).json({ message: "Pickup time is required" });
      return;
    }
    pickupDate = new Date(scheduledAt);
    if (Number.isNaN(pickupDate.getTime()) || pickupDate <= new Date()) {
      res.status(400).json({ message: "Pickup time must be a future date and time" });
      return;
    }
  }

  try {
    const order = await OrderModel.findOne({ _id: orderId, customerId: req.userId });
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }
    if (order.status !== "pending") {
      res.status(409).json({ message: "Only pending orders can be cancelled or rescheduled" });
      return;
    }

    if (action === "cancel") order.status = "cancelled";
    else order.scheduledAt = pickupDate!;
    await order.save();

    try {
      const laundry = await LaundryModel.findById(order.laundryId).select("ownerId");
      const owner = laundry ? await OwnerModel.findOne({ _id: laundry.ownerId, status: "active" }).select("userId") : null;
      if (owner) {
        await NotificationModel.create({
          ownerUserId: owner.userId,
          laundryId: order.laundryId,
          orderId: order._id,
          type: "order_status",
          title: action === "cancel" ? "Dalab waa la baajiyay" : "Waqtiga pickup-ka waa la beddelay",
          message: action === "cancel" ? `${order.customerName} ayaa baajiyay ${order.serviceName}.` : `${order.customerName} ayaa beddelay pickup-ka ${order.serviceName}.`,
        });
      }
    } catch (notificationError) {
      console.error("Customer order change saved, but owner notification could not be created:", notificationError);
    }

    res.status(200).json({ message: action === "cancel" ? "Order cancelled" : "Pickup time updated", order });
  } catch (error) {
    console.error("Failed to update customer order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// An owner can only see orders for their own active laundry.
export const getLaundryOrders = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const laundry = await getOwnerLaundry(req.userId);
    if (!laundry) {
      res.status(403).json({ message: "Active laundry owner access required" });
      return;
    }

    const orders = await OrderModel.find({ laundryId: laundry._id }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    console.error("Failed to load laundry orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Only the laundry owner can move an order through its processing states.
export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  const orderId = req.params.orderId;
  if (!isValidId(orderId)) {
    res.status(400).json({ message: "Invalid order ID" });
    return;
  }

  const { status } = req.body;
  const ownerStatuses: OrderStatus[] = ["accepted", "in_progress", "ready", "completed", "cancelled"];
  if (typeof status !== "string" || !ownerStatuses.includes(status as OrderStatus)) {
    res.status(400).json({ message: `Status must be one of: ${ownerStatuses.join(", ")}` });
    return;
  }

  try {
    const laundry = await getOwnerLaundry(req.userId);
    if (!laundry) {
      res.status(403).json({ message: "Active laundry owner access required" });
      return;
    }

    const order = await OrderModel.findOne({ _id: orderId, laundryId: laundry._id });
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ["accepted", "cancelled"],
      accepted: ["in_progress", "cancelled"],
      in_progress: ["ready"],
      ready: ["completed"],
      completed: [],
      cancelled: [],
    };
    if (!allowedTransitions[order.status].includes(status as OrderStatus)) {
      res.status(409).json({ message: `Order cannot move from ${order.status} to ${status}` });
      return;
    }

    order.status = status as OrderStatus;
    await order.save();

    // Ogeysii customer-ka marka order-kiisa status-ku is beddelo.
    try {
      const statusLabels: Record<OrderStatus, string> = {
        pending: "Sugaya",
        accepted: "La aqbalay",
        in_progress: "Shaqadu way socotaa",
        ready: "Waa diyaar",
        completed: "Waa la dhammeeyay",
        cancelled: "Waa la joojiyay",
      };
      await NotificationModel.create({
        customerUserId: order.customerId,
        laundryId: laundry._id,
        orderId: order._id,
        type: "order_status",
        title: "Xaaladda dalabka waa is beddeshay",
        message: `${order.serviceName}: ${statusLabels[order.status]}.`,
      });
    } catch (notificationError) {
      // Haddii notification-ku fashilmo, status update-ka guulaystay waa la hayaa.
      console.error("Order status updated, but customer notification could not be saved:", notificationError);
    }

    res.status(200).json({ message: "Order status updated", order });
  } catch (error) {
    console.error("Failed to update order status:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner-ku wuxuu order u xilsaaran karaa employee firfircoon oo isaga u shaqeeya.
export const assignOrderEmployee = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const orderId = req.params.orderId;
  const employeeId = req.body?.employeeId;
  if (!isValidId(orderId) || !isValidId(employeeId)) {
    res.status(400).json({ message: "Valid order and employee IDs are required" });
    return;
  }

  try {
    const laundry = await getOwnerLaundry(req.userId);
    if (!laundry) {
      res.status(403).json({ message: "Active laundry owner access required" });
      return;
    }

    const [order, employee] = await Promise.all([
      OrderModel.findOne({ _id: orderId, laundryId: laundry._id }),
      EmployeeModel.findOne({ _id: employeeId, ownerId: laundry.ownerId, status: "active" }),
    ]);
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }
    if (!employee) {
      res.status(404).json({ message: "Active employee not found" });
      return;
    }
    if (order.status === "completed" || order.status === "cancelled") {
      res.status(409).json({ message: "Completed or cancelled orders cannot be assigned" });
      return;
    }

    order.assignedEmployeeId = employee._id;
    order.assignedEmployeeName = employee.fullName;
    await order.save();
    res.status(200).json({ message: "Employee assigned to order", order });
  } catch (error) {
    console.error("Failed to assign employee to order:", error);
    res.status(500).json({ message: "Server error" });
  }
};
