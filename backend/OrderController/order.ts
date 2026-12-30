import type { Request, Response } from "express";
import mongoose from "mongoose";
import OrderModel, { type OrderStatus } from "../OrderModel/order.ts";
import ServiceModel from "../ServiceModel/service.ts";
import LaundryModel from "../laundryModal/laundry.modal.ts";
import UserModel from "../userModels/user.ts";
import OwnerModel from "../ownerModal/owner.ts";
import NotificationModel from "../NotificationModel/notification.ts";
import EmployeeModel from "../empolyee.modal/emp.modal.ts";

// Hubi in aqoonsiga la soo diray uu yahay qoraal ObjectId sax ah.
const isValidId = (id: unknown): id is string =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

const isPickupAvailable = (
  pickupDate: Date,
  laundry: { pickupDays: number[]; pickupStartTime: string; pickupEndTime: string }
) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Mogadishu",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(pickupDate);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const weekdays: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const day = weekdays[values.weekday];
  const requestedMinutes = Number(values.hour) * 60 + Number(values.minute);
  const pickupDays = laundry.pickupDays?.length ? laundry.pickupDays : [0, 1, 2, 3, 4, 5, 6];
  const [startHour, startMinute] = (laundry.pickupStartTime || "08:00").split(":").map(Number);
  const [endHour, endMinute] = (laundry.pickupEndTime || "18:00").split(":").map(Number);
  const startMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  return pickupDays.includes(day) &&
    requestedMinutes >= startMinutes &&
    requestedMinutes < endMinutes;
};

// Ka raadi owner firfircoon iyo laundry firfircoon oo isaga u gaar ah.
const getOwnerLaundry = async (userId: string) => {
  // Owner-ka ku raadi userId-ga ka yimid token-ka login-ka.
  const owner = await OwnerModel.findOne({ userId, status: "active" });
  // Haddii owner sax ah la waayo, null ku celi.
  if (!owner) return null;
  // Soo celi laundry-ga firfircoon ee owner-kan leeyahay.
  return LaundryModel.findOne({ ownerId: owner._id, status: "active" });
};

// Macmiil soo galay ayaa dalban kara adeeg firfircoon oo dadweynuhu arki karo.
export const createOrder = async (req: Request, res: Response): Promise<void> => {
  // Ka qaado userId-ga middleware-ka xaqiijiyay cookie-ga.
  const userId = req.userId;
  // Jooji haddii codsigu aanu lahayn user la xaqiijiyay.
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  // Ka akhri xogta adeegga iyo pickup-ka jirka codsiga.
  const { serviceId, quantity, scheduledAt, phone, address, notes } = req.body;
  // Hubi in aqoonsiga adeeggu sax yahay.
  if (!isValidId(serviceId)) {
    res.status(400).json({ message: "Valid service ID is required" });
    return;
  }
  // Tiradu waa inay noqotaa tiro sax ah oo ka weyn eber.
  if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
    res.status(400).json({ message: "Quantity must be a positive number" });
    return;
  }
  // Hubi in waqtiga pickup-ka la bixiyay.
  if (typeof scheduledAt !== "string" || !scheduledAt.trim()) {
    res.status(400).json({ message: "Pickup time is required" });
    return;
  }
  // U beddel waqtiga qoraalka ah taariikh JavaScript fahmi karto.
  const pickupDate = new Date(scheduledAt);
  // Diid taariikh khaldan ama waqti hore u dhacay.
  if (Number.isNaN(pickupDate.getTime()) || pickupDate <= new Date()) {
    res.status(400).json({ message: "Pickup time must be a future date and time" });
    return;
  }
  // Qoraalka dheeraadka ahi ha noqdo qoraal, dhererkiisuna yuusan dhaafin 1000 xaraf.
  if (notes !== undefined && (typeof notes !== "string" || notes.length > 1000)) {
    res.status(400).json({ message: "Notes must be text up to 1000 characters" });
    return;
  }

  try {
    // Qof kasta oo leh owner profile dalab macmiil ma samayn karo.
    const ownerAccount = await OwnerModel.exists({ userId });
    if (ownerAccount) {
      res.status(403).json({ message: "Owners cannot place customer orders" });
      return;
    }

    // Isla mar ahaantaana soo qaado macmiilka iyo adeegga firfircoon.
    const [user, service] = await Promise.all([
      UserModel.findById(userId).select("username email phone address isActive"),
      ServiceModel.findOne({ _id: serviceId, status: "active" }),
    ]);
    // Hubi in account-ka macmiilku jiro oo shaqaynayo.
    if (!user || !user.isActive) {
      res.status(401).json({ message: "Active customer account required" });
      return;
    }
    // Jooji haddii adeegga aan la helin ama aanu firfircoonayn.
    if (!service) {
      res.status(404).json({ message: "Active service not found" });
      return;
    }

    // Hubi in laundry-ga adeeggan bixiya uu weli firfircoon yahay.
    const laundry = await LaundryModel.findOne({ _id: service.laundryId, status: "active" })
      .select("ownerId pickupDays pickupStartTime pickupEndTime");
    if (!laundry) {
      res.status(404).json({ message: "Laundry is not available" });
      return;
    }
    if (!isPickupAvailable(pickupDate, laundry)) {
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const openDays = (laundry.pickupDays?.length ? laundry.pickupDays : [0, 1, 2, 3, 4, 5, 6])
        .map((day) => dayNames[day])
        .join(", ");
      res.status(400).json({
        message: `Pickup is available ${openDays}, ${laundry.pickupStartTime || "08:00"}–${laundry.pickupEndTime || "18:00"} Mogadishu time.`,
      });
      return;
    }

    // Adeegso telefoonka codsiga ku jira, haddii kale kan profile-ka macmiilka.
    const customerPhone = typeof phone === "string" ? phone.trim() : user.phone?.trim();
    // Adeegso cinwaanka codsiga ku jira, haddii kale kan profile-ka macmiilka.
    const deliveryAddress = typeof address === "string" ? address.trim() : user.address?.trim();
    // Dalabku ma socon karo haddii telefoon ama cinwaan maqan yahay.
    if (!customerPhone || !deliveryAddress) {
      res.status(400).json({ message: "Phone number and delivery address are required" });
      return;
    }

    // Adeeg qiime go'an leh hal unug oo keliya ayaa la dalban karaa.
    if (service.priceType === "fixed" && quantity !== 1) {
      res.status(400).json({ message: "Fixed-price services require quantity 1" });
      return;
    }

    // Samee dalabka adigoo kaydinaya xogta macmiilka iyo adeegga waqtiga dalabka.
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
      // Isku dhufo qiimaha iyo tirada, kuna koob laba meelood jajab ah.
      totalPrice: Number((service.price * quantity).toFixed(2)),
      scheduledAt: pickupDate,
      currency: "USD",
      paymentMethod: "cash",
      paymentStatus: "unpaid",
      ...(typeof notes === "string" && notes.trim() ? { notes: notes.trim() } : {}),
      // Dalab kasta oo cusub wuxuu ku bilaabmaa xaaladda sugitaanka.
      status: "pending",
    });

    // Isku day inaad owner-ka ogeysiiso in dalab cusub yimid.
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
      // Haddii ogeysiintu fashilanto, dalabkii horay loo sameeyay sidiisii ha u guulaysto.
      console.error("Order created, but owner notification could not be saved:", notificationError);
    }

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    console.error("Failed to create order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Macmiilku wuxuu arki karaa taariikhda dalabyadiisa oo keliya.
export const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    // Soo qaado dalabyada user-kan, kuwa cusubna marka hore muuji.
    const orders = await OrderModel.find({ customerId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    console.error("Failed to load customer orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Macmiilku wuxuu baajin karaa ama dib u jadwalayn karaa dalab sugaya oo isaga leh.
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
  // Akhri ficilka la codsaday iyo waqtiga pickup-ka cusub.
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
    // Dalabka ku raadi aqoonsigiisa iyo macmiilkiisa si aanu qof kale u taaban.
    const order = await OrderModel.findOne({ _id: orderId, customerId: req.userId });
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }
    // Macmiilku wuxuu wax ka beddeli karaa dalab sugaya oo keliya.
    if (order.status !== "pending") {
      res.status(409).json({ message: "Only pending orders can be cancelled or rescheduled" });
      return;
    }
    if (action === "reschedule" && pickupDate) {
      const laundry = await LaundryModel.findOne({ _id: order.laundryId, status: "active" })
        .select("pickupDays pickupStartTime pickupEndTime");
      if (!laundry || !isPickupAvailable(pickupDate, laundry)) {
        res.status(400).json({ message: "Choose an open pickup day and time in Mogadishu" });
        return;
      }
    }

    // Haddii la baajinayo, xaaladda u beddel cancelled; haddii kale pickup-ka cusboonaysii.
    if (action === "cancel") order.status = "cancelled";
    else order.scheduledAt = pickupDate!;
    // Kaydi baajinta ama waqtiga cusub ee pickup-ka.
    await order.save();

    // Owner-ka ogeysii isbeddelka uu macmiilku ku sameeyay dalabka.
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

// Owner-ku wuxuu arki karaa dalabyada laundry-giisa firfircoon oo keliya.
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

    // Soo qaado dalabyada laundry-ga, kuwa cusubna kor dhig.
    const orders = await OrderModel.find({ laundryId: laundry._id }).sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (error) {
    console.error("Failed to load laundry orders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner-ka laundry-ga oo keliya ayaa beddeli kara xaaladda habaynta dalabka.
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

  // Akhri xaaladda cusub ee owner-ku codsaday.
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

    // Qeex xaaladaha uu dalabku uga gudbi karo xaalad kasta.
    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ["accepted", "cancelled"],
      accepted: ["in_progress", "cancelled"],
      in_progress: ["ready"],
      ready: ["completed"],
      completed: [],
      cancelled: [],
    };
    // Diid booditaan xaaladeed aan ku jirin socodka la oggol yahay.
    if (!allowedTransitions[order.status].includes(status as OrderStatus)) {
      res.status(409).json({ message: `Order cannot move from ${order.status} to ${status}` });
      return;
    }

    // U deji dalabka xaaladda cusub.
    order.status = status as OrderStatus;
    // Kaydi xaaladda cusub database-ka.
    await order.save();

    // Ogeysii macmiilka marka xaaladda dalabkiisu is beddesho.
    try {
      // U diyaari magacyada xaaladaha af-Soomaali si ogeysiisku u fahmi karo.
      const statusLabels: Record<OrderStatus, string> = {
        pending: "Sugaya",
        accepted: "La aqbalay",
        in_progress: "Shaqadu way socotaa",
        ready: "Waa diyaar",
        completed: "Waa la dhammeeyay",
        cancelled: "Waa la joojiyay",
      };
      // U dir macmiilka ogeysiis sheegaya xaaladda cusub ee dalabkiisa.
      await NotificationModel.create({
        customerUserId: order.customerId,
        laundryId: laundry._id,
        orderId: order._id,
        type: "order_status",
        title: "Xaaladda dalabka waa is beddeshay",
        message: `${order.serviceName}: ${statusLabels[order.status]}.`,
      });
    } catch (notificationError) {
      // Haddii ogeysiintu fashilanto, isbeddelka xaaladda ee la kaydiyay sidiisii ayuu ahaanayaa.
      console.error("Order status updated, but customer notification could not be saved:", notificationError);
    }

    res.status(200).json({ message: "Order status updated", order });
  } catch (error) {
    console.error("Failed to update order status:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Owner-ku wuxuu dalab u xilsaaran karaa shaqaale firfircoon oo isaga u shaqeeya.
export const assignOrderEmployee = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  // Ka qaado aqoonsiga dalabka URL-ka iyo aqoonsiga shaqaalaha codsiga.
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

    // Hubi dalabka laundry-ga iyo shaqaalaha owner-ka isku mar.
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

    // Ku xidh aqoonsiga iyo magaca shaqaalaha dalabka.
    order.assignedEmployeeId = employee._id;
    order.assignedEmployeeName = employee.fullName;
    // Kaydi shaqaalaha loo xilsaaray dalabka.
    await order.save();
    res.status(200).json({ message: "Employee assigned to order", order });
  } catch (error) {
    console.error("Failed to assign employee to order:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const markOrderPaid = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  const orderId = req.params.orderId;
  if (!isValidId(orderId)) {
    res.status(400).json({ message: "Invalid order ID" });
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
    if (!["ready", "completed"].includes(order.status)) {
      res.status(409).json({ message: "Cash can be marked paid when the order is ready or completed" });
      return;
    }
    if (order.paymentStatus !== "paid") {
      order.paymentStatus = "paid";
      order.paymentPaidAt = new Date();
      await order.save();
    }
    res.status(200).json({ message: "Cash payment recorded", order });
  } catch (error) {
    console.error("Failed to record order payment:", error);
    res.status(500).json({ message: "Server error" });
  }
};
