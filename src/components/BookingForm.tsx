import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { User, Phone, MapPin, Calendar, Briefcase, Car, Send, CheckCircle2 } from "lucide-react";
import { fleet, formatNaira } from "../utils/mockData";
import { WhatsAppIcon } from "./icons";

interface BookingFormProps {
  selectedVehicle: string;
  setSelectedVehicle: (vehicleName: string) => void;
}

type FieldName =
  | "name"
  | "phone"
  | "vehicle"
  | "service"
  | "pickupLocation"
  | "returnLocation"
  | "pickupDate"
  | "returnDate";

type Errors = Partial<Record<FieldName, string>>;

interface BookingSummary {
  name: string;
  phone: string;
  vehicleName: string;
  vehicleType: string;
  service: string;
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  returnDate: string;
  billedDays: number;
  dailyRate: number;
  estimatedTotal: number;
  whatsappUrl: string;
}

const inputClass =
  "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3.5 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-red-500 focus:ring-1 focus:ring-red-500/20";
const selectClass =
  "w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3.5 pr-10 text-sm text-zinc-300 outline-none transition focus:border-red-500 focus:ring-1 focus:ring-red-500/20 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2050/svg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23a1a1aa%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22/%3E%3C/svg%3E')] bg-[length:12px_12px] bg-[right_16px_center] bg-no-repeat";
const labelClass =
  "text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5";
const errorClass = "text-xs font-semibold text-red-400";

function todayString(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function parseDate(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value: string): string {
  const date = parseDate(value);
  if (!date) return value;
  return date.toLocaleDateString("en-NG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Billed days run from the pickup date to the return date, with a
// minimum of 1 day, so a same-day return is billed as 1 day.
function billedDays(pickupDate: string, returnDate: string): number | null {
  const pickup = parseDate(pickupDate);
  const ret = parseDate(returnDate);
  if (!pickup || !ret) return null;
  const diff = Math.round((ret.getTime() - pickup.getTime()) / 86400000);
  if (diff < 0) return null;
  return Math.max(1, diff);
}

export default function BookingForm({ selectedVehicle, setSelectedVehicle }: BookingFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [returnLocation, setReturnLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [service, setService] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<BookingSummary | null>(null);

  // Book Now on a fleet card changes the vehicle from outside the form,
  // so drop any summary built for the previously selected vehicle.
  useEffect(() => {
    setSummary(null);
  }, [selectedVehicle]);

  const today = todayString();
  const vehicle = fleet.find((car) => car.name === selectedVehicle) ?? null;
  const days = billedDays(pickupDate, returnDate);
  const estimatedTotal = vehicle && days ? vehicle.dailyRate * days : null;

  const liveEstimate = useMemo(() => {
    if (!vehicle) return "Choose a vehicle and your dates to see the estimated total.";
    if (!pickupDate || !returnDate) {
      return `${vehicle.name} is ${formatNaira(vehicle.dailyRate)} per day. Add your pickup and return dates to see the estimated total.`;
    }
    if (days === null) return "Your return date needs to be on or after your pickup date.";
    return `${days} billed ${days === 1 ? "day" : "days"} at ${formatNaira(vehicle.dailyRate)} per day. Estimated total ${formatNaira(vehicle.dailyRate * days)}.`;
  }, [vehicle, pickupDate, returnDate, days]);

  // Any edit clears that field's error and drops a stale summary,
  // so the WhatsApp message always matches what is on screen.
  const update = (field: FieldName, setter: (value: string) => void) => (value: string) => {
    setter(value);
    setSummary(null);
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!name.trim()) next.name = "Please enter your full name.";
    const phoneDigits = phone.replace(/\D/g, "");
    if (!phone.trim()) {
      next.phone = "Please enter your phone number.";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      next.phone = "Please enter a valid phone number.";
    }
    if (!vehicle) next.vehicle = "Please choose a vehicle.";
    if (!service) next.service = "Please choose a service.";
    if (!pickupLocation.trim()) next.pickupLocation = "Please enter where we should bring the car.";
    if (!returnLocation.trim()) next.returnLocation = "Please enter where the car will be returned.";
    if (!pickupDate) {
      next.pickupDate = "Please choose a pickup date.";
    } else if (pickupDate < today) {
      next.pickupDate = "Pickup date cannot be in the past. Please choose today or a later date.";
    }
    if (!returnDate) {
      next.returnDate = "Please choose a return date.";
    } else if (pickupDate && returnDate < pickupDate) {
      next.returnDate = "Return date cannot be before the pickup date.";
    }
    return next;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !vehicle || days === null || estimatedTotal === null) {
      setSummary(null);
      const firstField = Object.keys(nextErrors)[0];
      if (firstField) {
        document.getElementById(`booking-${firstField}`)?.focus();
      }
      return;
    }

    const message = [
      "New Booking Request: Real Cars Transport",
      "",
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Vehicle: ${vehicle.name} (${vehicle.type})`,
      `Service: ${service}`,
      `Pickup location: ${pickupLocation.trim()}`,
      `Pickup date: ${formatDate(pickupDate)}`,
      `Return location: ${returnLocation.trim()}`,
      `Return date: ${formatDate(returnDate)}`,
      `Billed days: ${days}`,
      `Daily rate: ${formatNaira(vehicle.dailyRate)}`,
      `Estimated total: ${formatNaira(estimatedTotal)}`,
      "",
      "Kindly confirm availability and the final rate. Thank you.",
    ].join("\n");

    setSummary({
      name: name.trim(),
      phone: phone.trim(),
      vehicleName: vehicle.name,
      vehicleType: vehicle.type,
      service,
      pickupLocation: pickupLocation.trim(),
      returnLocation: returnLocation.trim(),
      pickupDate,
      returnDate,
      billedDays: days,
      dailyRate: vehicle.dailyRate,
      estimatedTotal,
      whatsappUrl: `https://wa.me/2349039944383?text=${encodeURIComponent(message)}`,
    });
  };

  const fieldError = (field: FieldName) =>
    errors[field] ? (
      <p id={`booking-${field}-error`} role="alert" className={errorClass}>
        {errors[field]}
      </p>
    ) : null;

  const errorProps = (field: FieldName) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `booking-${field}-error` : undefined,
  });

  return (
    <section id="quote" className="mx-auto w-full max-w-4xl px-6 py-24 relative">
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
        <span className="text-xs uppercase font-extrabold tracking-widest text-red-500">Akure Bookings</span>
        <h2 className="text-3xl font-black tracking-tight sm:text-5xl">Quick Booking Request</h2>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Choose a vehicle and your dates to see the estimated total, then send the details to us on WhatsApp to confirm availability.
        </p>
      </div>

      <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/30 backdrop-blur-xl p-6 sm:p-8 md:p-10 shadow-2xl">
        <form onSubmit={handleSubmit} noValidate className="grid gap-6 sm:grid-cols-2 relative z-10">
          <div className="flex flex-col gap-2">
            <label htmlFor="booking-name" className={labelClass}>
              <User size={13} className="text-red-500" />
              Full Name
            </label>
            <input
              id="booking-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => update("name", setName)(e.target.value)}
              className={inputClass}
              placeholder="Enter your name"
              {...errorProps("name")}
            />
            {fieldError("name")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-phone" className={labelClass}>
              <Phone size={13} className="text-red-500" />
              Your Phone Number
            </label>
            <input
              id="booking-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => update("phone", setPhone)(e.target.value)}
              className={inputClass}
              placeholder="080 0000 0000"
              {...errorProps("phone")}
            />
            {fieldError("phone")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-vehicle" className={labelClass}>
              <Car size={13} className="text-red-500" />
              Vehicle
            </label>
            <select
              id="booking-vehicle"
              value={selectedVehicle}
              onChange={(e) => update("vehicle", setSelectedVehicle)(e.target.value)}
              className={selectClass}
              {...errorProps("vehicle")}
            >
              <option value="" disabled>
                Select a vehicle
              </option>
              {fleet.map((car) => (
                <option key={car.name} value={car.name}>
                  {car.name} ({car.type}) - {formatNaira(car.dailyRate)}/day
                </option>
              ))}
            </select>
            {fieldError("vehicle")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-service" className={labelClass}>
              <Briefcase size={13} className="text-red-500" />
              Requested Service
            </label>
            <select
              id="booking-service"
              value={service}
              onChange={(e) => update("service", setService)(e.target.value)}
              className={selectClass}
              {...errorProps("service")}
            >
              <option value="" disabled>
                Select service
              </option>
              <option value="Self-drive">Self-drive</option>
              <option value="Chauffeur-driven">With Professional Driver</option>
              <option value="Airport transfer">Airport transfer</option>
              <option value="Inter-state">Inter-state journey</option>
              <option value="Luxury event">Luxury event rental</option>
            </select>
            {fieldError("service")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-pickupLocation" className={labelClass}>
              <MapPin size={13} className="text-red-500" />
              Pickup Location
            </label>
            <input
              id="booking-pickupLocation"
              type="text"
              value={pickupLocation}
              onChange={(e) => update("pickupLocation", setPickupLocation)(e.target.value)}
              className={inputClass}
              placeholder="e.g. Alagbaka, Akure"
              {...errorProps("pickupLocation")}
            />
            {fieldError("pickupLocation")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-returnLocation" className={labelClass}>
              <MapPin size={13} className="text-red-500" />
              Return Location
            </label>
            <input
              id="booking-returnLocation"
              type="text"
              value={returnLocation}
              onChange={(e) => update("returnLocation", setReturnLocation)(e.target.value)}
              className={inputClass}
              placeholder="e.g. Alagbaka, Akure"
              {...errorProps("returnLocation")}
            />
            {fieldError("returnLocation")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-pickupDate" className={labelClass}>
              <Calendar size={13} className="text-red-500" />
              Pickup Date
            </label>
            <input
              id="booking-pickupDate"
              type="date"
              min={today}
              value={pickupDate}
              onChange={(e) => update("pickupDate", setPickupDate)(e.target.value)}
              className={inputClass}
              {...errorProps("pickupDate")}
            />
            {fieldError("pickupDate")}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="booking-returnDate" className={labelClass}>
              <Calendar size={13} className="text-red-500" />
              Return Date
            </label>
            <input
              id="booking-returnDate"
              type="date"
              min={pickupDate || today}
              value={returnDate}
              onChange={(e) => update("returnDate", setReturnDate)(e.target.value)}
              className={inputClass}
              {...errorProps("returnDate")}
            />
            {fieldError("returnDate")}
          </div>

          <div className="sm:col-span-2 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-4">
            <p className="text-sm font-semibold text-white" aria-live="polite">
              {liveEstimate}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Billed days run from your pickup date to your return date, with a minimum of 1 day, so a same-day return is billed as 1 day. The total is an estimate from the daily rate. We will confirm the final rate and availability on WhatsApp.
            </p>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center rounded-lg bg-red-500 px-6 py-4 text-sm font-extrabold text-white transition-all hover:bg-red-600 hover:scale-[1.01] shadow-lg shadow-red-500/10 cursor-pointer"
            >
              <Send size={15} className="mr-2" />
              Review Booking Details
            </button>
          </div>
        </form>

        {summary && (
          <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-5 sm:p-6" aria-live="polite">
            <div className="flex items-start gap-3">
              <CheckCircle2 size={22} className="mt-0.5 flex-shrink-0 text-emerald-400" />
              <div>
                <h3 className="text-lg font-black text-white">Your booking request</h3>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                  Check the details below. This does not reserve the car yet. Press the WhatsApp button to open WhatsApp with these details filled in, then press Send there so we can confirm availability.
                </p>
              </div>
            </div>

            <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Name</dt>
                <dd className="mt-0.5 font-semibold text-white">{summary.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Your phone</dt>
                <dd className="mt-0.5 font-semibold text-white">{summary.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Vehicle</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  {summary.vehicleName} ({summary.vehicleType})
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Service</dt>
                <dd className="mt-0.5 font-semibold text-white">{summary.service}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Pickup</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  {summary.pickupLocation}
                  <span className="block font-normal text-zinc-400">{formatDate(summary.pickupDate)}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Return</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  {summary.returnLocation}
                  <span className="block font-normal text-zinc-400">{formatDate(summary.returnDate)}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Duration</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  {summary.billedDays} billed {summary.billedDays === 1 ? "day" : "days"} at {formatNaira(summary.dailyRate)} per day
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold uppercase tracking-wider text-zinc-500">Estimated total</dt>
                <dd className="mt-0.5 text-lg font-black text-red-400">{formatNaira(summary.estimatedTotal)}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={summary.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white transition-colors hover:bg-emerald-500"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Send on WhatsApp: 0903 994 4383
              </a>
              <a
                href="tel:07062002717"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-zinc-800"
              >
                <Phone size={15} className="text-red-500" />
                Call us: 0706 200 2717
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
