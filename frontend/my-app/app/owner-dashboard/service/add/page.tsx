
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";

type PriceType = "per_item" | "per_kg" | "fixed";

export default function AddServicePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    serviceName: "",
    description: "",
    price: "",
    priceType: "per_item" as PriceType,
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Xogta form-ka ayaa hal state lagu cusbooneysiinayaa
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const numericPrice = Number(formData.price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Fadlan geli qiime sax ah.");
      return;
    }

    setSaving(true);

    try {
      await axios.post(
        "http://localhost:8000/api/services",
        {
          ...formData,
          price: numericPrice,
        },
        { withCredentials: true }
      );

      router.push("/owner-dashboard/service/myservice");

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          setError("API-ga adeegyada lama helin. Dib u bilow backend server-ka, kadib mar kale isku day.");
        } else if (!err.response) {
          setError("Backend-ka lama gaari karo. Hubi in server-ku ka shaqaynayo port 8000.");
        } else {
          setError(err.response.data?.message || "Adeegga lama diiwaangelin.");
        }
      } else {
        setError("Waxbaa khaldamay. Mar kale isku day.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">

      <Link href="/owner-dashboard/service/myservice">
        ← Adeegyadayda
      </Link>

      <div className="rounded-2xl border bg-white p-6 shadow-sm">

        <h1 className="mb-2 text-2xl font-bold">
          Diiwaangeli adeeg cusub
        </h1>

        <p className="mb-6 text-sm text-gray-500">
          Adeeggan waxaa lagu xiri doonaa Laundry-gaaga.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div>
            <label>Magaca adeegga</label>
            <input
              className="mt-2 w-full rounded-lg border p-3"
              name="serviceName"
              value={formData.serviceName}
              onChange={handleChange}
              placeholder="Tusaale: Dhar dhaqid"
              required
            />
          </div>

          <div>
            <label>Faahfaahin</label>
            <textarea
              className="mt-2 w-full rounded-lg border p-3"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Sharax adeegga"
              rows={4}
            />
          </div>

          <div>
            <label>Qiimaha</label>
            <input
              className="mt-2 w-full rounded-lg border p-3"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="Tusaale: 5.00"
              required
            />
          </div>

          <div>
            <label>Nooca qiimaha</label>
            <select
              className="mt-2 w-full rounded-lg border p-3"
              name="priceType"
              value={formData.priceType}
              onChange={handleChange}
            >
              <option value="per_item">Shay kasta</option>
              <option value="per_kg">Kiilo kasta</option>
              <option value="fixed">Qiime go'an</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-sky-900 p-3 font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Waa la kaydinayaa..." : "Diiwaangeli adeegga"}
          </button>

        </form>
      </div>
    </div>
  );
}
