"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Car,
  Search,
  AlertCircle,
  Users,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  ClipboardCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAutoRefresh } from "@/context/SettingsContext";
import { trafficService } from "@/lib/api/trafficService";
import { civilRegistryService } from "@/lib/api/civilRegistryService";
import { filesService } from "@/lib/api/filesService";
import { formatDate } from "@/lib/utils";
import { Vehicle } from "@/types/traffic";
import {
  CitizenCivilRecord,
  GENDER_LABELS,
  MARITAL_STATUS_LABELS,
} from "@/types/civilRegistry";
import {
  BentoCard,
  StaggerGrid,
  StaggerItem,
  AnimatedCounter,
} from "@/components/motion";

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export default function VehiclesPage() {
  const { user } = useAuth();
  const [plateNumber, setPlateNumber] = useState("");
  const [plateType, setPlateType] = useState<"all" | "private" | "commercial">("all");
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [vehicleResult, setVehicleResult] = useState<Vehicle | null>(null);
  const [ownerCitizen, setOwnerCitizen] = useState<CitizenCivilRecord | null>(null);

  const runLookup = async (plateRaw: string) => {
    const plate = plateRaw.trim();
    if (!plate) return;
    setSearching(true);
    try {
      const vehicle = await trafficService.getVehicleByPlate(plate).catch(() => null);
      setVehicleResult(vehicle);
      if (vehicle?.currentOwnerNationalId) {
        const owner = await civilRegistryService
          .searchCitizenByNationalId(vehicle.currentOwnerNationalId)
          .catch(() => null);
        setOwnerCitizen(owner);
      } else {
        setOwnerCitizen(null);
      }
      setSearched(true);
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plateNumber.trim()) return;
    void runLookup(plateNumber);
  };

  const handleRefresh = () => {
    if (plateNumber.trim()) {
      void runLookup(plateNumber);
    }
  };

  useAutoRefresh(handleRefresh);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Page Header */}
      <BentoCard variant="hero" className="rounded-3xl p-6 md:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-[#BFE5DF]/25 text-[#BFE5DF] backdrop-blur-md">
                <Car className="w-3.5 h-3.5 text-[#147A77] dark:text-[#BFE5DF]" />
                <span>منظومة تسجيل وفحص المركبات</span>
              </span>
              <span className="text-xs text-white/75">
                | {user.branchName || "مرور أمانة العاصمة"}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white font-headline-lg">
              سجل المركبات والفحص الدوري
            </h1>
            <p className="text-[#BFE5DF]/85 text-sm md:text-base">
              الاستعلام عن ملكيات المركبات، أرقام اللوحات، ووثائق التسيير المعتمدة
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={searching}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/12 hover:bg-white/20 border border-[#BFE5DF]/25 text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-60"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-4 h-4 text-[#BFE5DF] ${searching ? "animate-spin" : ""}`} />
              <span>تحديث</span>
            </button>
            <Link href="/traffic/employees" className="hw-coral-btn">
              <Users className="w-4 h-4" />
              <span>كادر وضباط الفرع</span>
            </Link>
          </div>
        </div>
      </BentoCard>

      {/* KPI Strip */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StaggerItem>
          <BentoCard interactive className="rounded-2xl p-5 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#456A6D] dark:text-[#BFE5DF]/80">
                المركبات المسجلة (الخادم)
              </span>
              <div className="p-2 rounded-xl bg-[#0C4A4E]/10 dark:bg-[#BFE5DF]/12 text-[#0C4A4E] dark:text-[#BFE5DF]">
                <Car className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-[#0C4A4E] dark:text-white font-headline-lg">
              <AnimatedCounter value={0} />
            </div>
            <div className="text-xs text-[#6D898A] dark:text-[#93B4B1] mt-1">
              بانتظار تفعيل وحدة المركبات في API
            </div>
          </BentoCard>
        </StaggerItem>

        <StaggerItem>
          <BentoCard interactive className="rounded-2xl p-5 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#456A6D] dark:text-[#BFE5DF]/80">
                سجلات الفحص الفني الدوري
              </span>
              <div className="p-2 rounded-xl bg-[#147A77]/12 text-[#0C4A4E] dark:text-[#BFE5DF]">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-lg font-extrabold text-amber-700 dark:text-amber-300">
              قيد التطوير بالخادم
            </div>
            <div className="text-xs text-[#6D898A] dark:text-[#93B4B1] mt-1">
              لا توجد بيانات تجريبية أو وهمية
            </div>
          </BentoCard>
        </StaggerItem>

        <StaggerItem>
          <BentoCard variant="mint" interactive className="rounded-2xl p-5 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-[#0C4A4E] dark:text-[#BFE5DF]">
                معايير التسجيل والتحقق
              </span>
              <div className="p-2 rounded-xl bg-white/60 dark:bg-[#052F31]/60 text-[#0C4A4E] dark:text-[#BFE5DF]">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-[#0C4A4E] dark:text-white font-headline-lg">
              <AnimatedCounter value={100} suffix="%" />
            </div>
            <div className="text-xs text-[#147A77] dark:text-[#BFE5DF]/80 mt-1 font-medium">
              متوافق مع بنية Huwiyati.API
            </div>
          </BentoCard>
        </StaggerItem>
      </StaggerGrid>

      {/* Backend Alignment Notice */}
      <BentoCard
        variant="subtle"
        className="rounded-2xl p-5 sm:p-6 border-amber-500/25 bg-amber-500/10 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200 space-y-3"
      >
        <div className="flex items-center gap-2.5 font-bold text-amber-900 dark:text-amber-200 text-sm sm:text-base">
          <AlertCircle className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0" />
          <span>تنبيه نظامي: وحدة سجلات المركبات قيد التطوير في الخادم الخلفي (API Under Development)</span>
        </div>
        <p className="text-xs leading-relaxed text-[#456A6D] dark:text-[#BFE5DF]/85">
          الواجهة الخلفية الحالية (Huwiyati.API) لا تتضمن متحكمات خاصة بسجلات المركبات ولوحات السير بعد. تم إيقاف عرض أي بيانات وهمية لضمان تطابق الفرونت إند مع الباكند الفعلي.
        </p>
        <div className="pt-3 border-t border-amber-500/20 flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="text-[#0C4A4E] dark:text-[#BFE5DF] font-bold">
            الخدمات المفعلة لقطاع المرور حالياً:
          </span>
          <Link
            href="/traffic/employees"
            className="text-[#147A77] dark:text-[#BFE5DF] hover:underline flex items-center gap-1"
          >
            <span>إدارة ضباط وكادر الفرع والتكليف الرسمي (/api/v1/Employees)</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </BentoCard>

      {/* Lookup Card */}
      <BentoCard className="rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm sm:text-base font-bold text-[#0C4A4E] dark:text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-[#147A77] dark:text-[#BFE5DF]" />
            <span>الاستعلام عن مركبة برقم اللوحة</span>
          </h3>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setPlateType("all")}
              aria-pressed={plateType === "all"}
              data-active={plateType === "all"}
              className="hw-pill-btn text-xs py-1.5 px-3"
            >
              جميع اللوحات
            </button>
            <button
              type="button"
              onClick={() => setPlateType("private")}
              aria-pressed={plateType === "private"}
              data-active={plateType === "private"}
              className="hw-pill-btn text-xs py-1.5 px-3"
            >
              خصوصي
            </button>
            <button
              type="button"
              onClick={() => setPlateType("commercial")}
              aria-pressed={plateType === "commercial"}
              data-active={plateType === "commercial"}
              className="hw-pill-btn text-xs py-1.5 px-3"
            >
              أجرة / نقل
            </button>
          </div>
        </div>

        <form onSubmit={handleSearch} autoComplete="off" className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={plateNumber}
            onChange={(e) => setPlateNumber(e.target.value)}
            placeholder="أدخل رقم اللوحة (مثال: 1/14285)..."
            className="flex-1 bg-white/80 dark:bg-[#07383B]/80 border border-[#E7EEEB] dark:border-[#BFE5DF]/20 rounded-xl px-4 py-2.5 text-xs font-mono text-[#163D42] dark:text-[#F1F6F4] placeholder:text-[#6D898A] dark:placeholder:text-[#93B4B1] outline-none focus:border-[#147A77] dark:focus:border-[#BFE5DF]/50"
          />
          <button
            type="submit"
            disabled={searching}
            className="hw-coral-btn text-xs px-6 py-2.5"
          >
            {searching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>استعلام</span>
          </button>
        </form>

        <AnimatePresence>
          {searched && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            >
              {vehicleResult ? (
                <div className="hw-mint-card rounded-2xl p-5 space-y-4 border border-[#147A77]/25">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0C4A4E]/10 dark:border-[#BFE5DF]/15 pb-3">
                    <div className="flex items-center gap-3">
                      {(vehicleResult.currentOwnerPhotoUrl || ownerCitizen?.photoUrl) && (
                        <img
                          src={filesService.getFullUrl(
                            vehicleResult.currentOwnerPhotoUrl || ownerCitizen?.photoUrl
                          )}
                          alt={vehicleResult.currentOwnerFullName}
                          className="w-12 h-14 rounded-xl object-cover border border-[#0C4A4E]/15 shrink-0"
                        />
                      )}
                      <div>
                        <h4 className="font-bold text-sm text-[#052F31] dark:text-white">
                          {vehicleResult.manufacturer} {vehicleResult.model} ({vehicleResult.manufactureYear})
                        </h4>
                        <p className="text-xs font-mono font-bold text-[#0C4A4E] dark:text-[#BFE5DF]">
                          لوحة: {vehicleResult.plateNumber} — {vehicleResult.plateGovernorate}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/25">
                      {vehicleResult.isInspected ? "مفحوصة فنياً" : "بانتظار الفحص"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">المالك الحالي</span>
                      <span className="font-bold text-[#163D42] dark:text-white">
                        {ownerCitizen?.fullName || vehicleResult.currentOwnerFullName || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">الرقم الوطني للمالك</span>
                      <span className="font-mono font-bold text-[#163D42] dark:text-white" dir="ltr">
                        {vehicleResult.currentOwnerNationalId || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">هاتف المالك</span>
                      <span className="font-mono font-semibold text-[#163D42] dark:text-white" dir="ltr">
                        {vehicleResult.currentOwnerPhone || ownerCitizen?.phoneNumber || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">تاريخ ميلاد المالك</span>
                      <span className="font-mono font-semibold text-[#163D42] dark:text-white" dir="ltr">
                        {formatDate(ownerCitizen?.dateOfBirth)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">الجنس / الحالة / الفصيلة</span>
                      <span className="font-semibold text-[#163D42] dark:text-white">
                        {[
                          ownerCitizen?.gender ? GENDER_LABELS[ownerCitizen.gender] : "",
                          ownerCitizen?.maritalStatus ? MARITAL_STATUS_LABELS[ownerCitizen.maritalStatus] : "",
                          ownerCitizen?.bloodType,
                        ]
                          .filter(Boolean)
                          .join(" • ") || "—"}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">سكن المالك</span>
                      <span className="font-semibold text-[#163D42] dark:text-white">
                        {[
                          vehicleResult.currentOwnerGovernorate || ownerCitizen?.governorate,
                          vehicleResult.currentOwnerDistrict || ownerCitizen?.district,
                          vehicleResult.currentOwnerAddressDetails || ownerCitizen?.addressDetails,
                        ]
                          .filter(Boolean)
                          .join(" - ") || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#6D898A] dark:text-[#BFE5DF]/70 block">انتهاء التسيير</span>
                      <span className="font-mono font-semibold text-[#163D42] dark:text-white" dir="ltr">
                        {formatDate(vehicleResult.licenseExpiryDate)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="hw-table-wrap rounded-2xl p-6 text-center space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-[#0C4A4E]/10 dark:bg-[#BFE5DF]/12 text-[#0C4A4E] dark:text-[#BFE5DF] flex items-center justify-center mx-auto">
                    <Car className="w-5 h-5" />
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#163D42] dark:text-[#F1F6F4]">
                    لا توجد سجلات مركبات مسجلة في قاعدة البيانات لهذا الرقم.
                  </p>
                  <p className="text-xs text-[#6D898A] dark:text-[#93B4B1]">
                    سيتم تفعيل الخدمة فور اكتمال بناء وحدات المرور بالخادم.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </BentoCard>
    </div>
  );
}
