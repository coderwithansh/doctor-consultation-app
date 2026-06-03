"use client";
import React from "react";
interface Medicine {
  name: string;
  qunty: string;
  frequency: string;
  duration: string;
}
import { useRef } from "react";




interface Props {
  appointment: any;
}

const PrescriptionPrintPage = ({ appointment }: Props) => {
  const prescriptionRef = useRef<HTMLDivElement>(null);
  const patient = appointment?.patientId;
  const doctor = appointment?.doctorId;
  const medicines: Medicine[] = appointment?.medicines || [];

  const printPrescription = () => {
    window.print();
  };

  return (
    <>
      <div
        id="prescription-print-page"
        style={{
          width: "794px",
          minHeight: "1123px",
          backgroundColor: "#ffffff",
          color: "#111827",
        }}
      >
        <button
          onClick={printPrescription}
          className="mb-4 rounded-lg bg-blue-700 px-4 py-2 text-white print:hidden"
        >
          Download / Print Prescription
        </button>

        <div className="mx-auto min-h-[1123px] w-[794px] bg-white p-8 text-gray-900 shadow-lg print:shadow-none">
          {/* Header */}
          <div className="flex items-center justify-between border-b-4 border-blue-800 pb-6">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700">
                +
              </div>

              <div>
                <h1 className="text-3xl font-bold text-blue-900">
                  MediCare Online
                </h1>
                <p className="text-sm text-gray-500">
                  Your Health, Our Priority
                </p>
              </div>
            </div>

            <div className="text-right">
              <h2 className="text-2xl font-bold text-blue-900">
                {doctor?.hospitalInfo?.name || "City Care Hospital"}
              </h2>
              <p className="text-sm text-gray-600">
                {doctor?.hospitalInfo?.address || "Hospital Address"}
              </p>
              <p className="text-sm text-gray-600">
                {doctor?.hospitalInfo?.city || "City"}, India
              </p>
            </div>
          </div>

          {/* Appointment Info */}
          <div className="my-8 grid grid-cols-4 gap-4 border-b pb-6">
            <Info title="Prescription No." value={`RX-${appointment?._id?.slice(-6) || "000001"}`} />
            <Info title="Appointment Date" value={new Date(appointment?.slotStartIso).toLocaleDateString()} />
            <Info title="Appointment Time" value={new Date(appointment?.slotStartIso).toLocaleTimeString()} />
            <Info title="Consulted By" value={doctor?.name || "Doctor"} />
          </div>

          {/* Patient Details */}
          <SectionTitle title="Patient Details" />

          <div className="mb-8 rounded-xl border p-5">
            <div className="grid grid-cols-3 gap-5">
              <Info title="Patient Name" value={patient?.name || "-"} />
              <Info title="Phone Number" value={patient?.phone || "-"} />
              <Info title="Age / Gender" value={`${patient?.age || "-"} / ${patient?.gender || "-"}`} />
            </div>

            <div className="mt-5">
              <Info title="Address" value={patient?.address || "-"} />
            </div>
          </div>

          {/* Medicines */}
          <SectionTitle title="Prescribed Medicines" />

          <table className="mb-8 w-full border-collapse overflow-hidden rounded-xl border text-sm">
            <thead>
              <tr className="bg-blue-900 text-white">
                <th className="border p-3">S. No.</th>
                <th className="border p-3">Medicine Name</th>
                <th className="border p-3">Quantity</th>
                <th className="border p-3">When / Frequency</th>
                <th className="border p-3">Duration</th>
              </tr>
            </thead>

            <tbody>
              {medicines.length > 0 ? (
                medicines.map((medicine, index) => (
                  <tr key={index} className="text-center">
                    <td className="border p-3">{index + 1}</td>
                    <td className="border p-3 text-left font-medium">
                      {medicine.name}
                    </td>
                    <td className="border p-3">{medicine.qunty || "-"}</td>
                    <td className="border p-3">{medicine.frequency || "-"}</td>
                    <td className="border p-3">{medicine.duration || "-"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border p-4 text-center" colSpan={5}>
                    No medicines added
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Notes */}
          <div className="mb-10 rounded-xl border p-5">
            <h3 className="mb-2 font-bold text-blue-900">
              Doctor's Notes / Instructions
            </h3>
            <p className="text-sm text-gray-700">
              {appointment?.notes || "Take medicines as directed."}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-auto border-t-2 border-blue-800 pt-6">
            <div className="grid grid-cols-3 gap-6">
              <div>
                <h3 className="font-bold text-blue-900">MediCare Online</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Website: www.medicareonline.com
                </p>
                <p className="text-sm text-gray-600">
                  Email: support@medicareonline.com
                </p>
                <p className="text-sm text-gray-600">
                  Phone: +91 98765 43210
                </p>
              </div>

              <div className="text-center">
                <h3 className="font-bold text-blue-900">
                  Your Health, Our Priority
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  Thank you for choosing our service.
                </p>
              </div>

              <div className="text-center">
                <div className="mb-2 h-12 border-b border-gray-400"></div>
                <p className="font-semibold text-blue-900">
                  {doctor?.name || "Doctor Signature"}
                </p>
                <p className="text-sm text-gray-600">
                  Doctor's Signature
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 bg-blue-900 py-3 text-center text-sm text-white">
            This is a computer generated prescription.
          </div>
        </div>
      </div>
    </>
  );
};

const Info = ({ title, value }: { title: string; value: any }) => (
  <div>
    <p className="text-xs font-bold uppercase text-blue-900">{title}</p>
    <p className="mt-1 text-sm text-gray-700">{value}</p>
  </div>
);

const SectionTitle = ({ title }: { title: string }) => (
  <h2 className="mb-3 inline-block rounded-md bg-blue-900 px-5 py-2 text-sm font-bold uppercase text-white">
    {title}
  </h2>
);

export default PrescriptionPrintPage;