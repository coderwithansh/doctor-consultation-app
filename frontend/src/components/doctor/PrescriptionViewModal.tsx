import { useRef } from "react";
import { Appointment } from "@/store/appointmentStore";
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Check,
  Copy,
  FileText,
  X,
  Calendar,
  User,
  Stethoscope,
  ClipboardPlus,
  Download,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import jsPDF from "jspdf";
// import html2pdf from "html2pdf.js";
// import PrescriptionPrintPage from "./PrescriptionPrintPage";

interface PrescriptionViewModalProps {
  appointment: Appointment;
  userType: "doctor" | "patient";
  trigger: React.ReactNode;
}

const PrescriptionViewModal = ({
  appointment,
  userType,
  trigger,
}: PrescriptionViewModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // const prescriptionRef = useRef<HTMLDivElement>(null);

  const otherUser =
    userType === "doctor" ? appointment?.patientId : appointment?.doctorId;

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";

    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const copyToClipboard = async () => {
    try {
      if (!appointment?.prescription) return;

      await navigator.clipboard.writeText(appointment.prescription);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy prescription", error);
    }
  };

  const handleDownload = () => {
    // console.log("FULL PATIENT DATA:", appointment?.patientId);
    //  console.log("FULL APPOINTMENT:", appointment);

    // console.log("PATIENT:", appointment?.patientId);

    // console.log("DOCTOR:", appointment?.doctorId);

    // console.log("MEDICINES:", appointment?.medicines);
    const pdf = new jsPDF("p", "mm", "a4");

    const patient = appointment?.patientId;
    const doctor = appointment?.doctorId;
    const medicines = appointment?.medicines || [];

    const doctorSpecialization =
      doctor?.specialization || doctor?.scecialization || doctor?.category?.[0] || "-";

    // Header
    pdf.setFillColor(30, 58, 138);
    pdf.rect(0, 0, 210, 24, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(18);
    pdf.text("MediCare Online", 15, 15);

    pdf.setFontSize(10);
    pdf.text("Medical Prescription", 155, 15);

    pdf.setTextColor(0, 0, 0);

    // Hospital
    // =====================
    // Hospital + Doctor Row
    // =====================

    pdf.setFontSize(13);
    pdf.setFont("", "bold");

    pdf.text("Hospital Details", 15, 38);
    pdf.text("Doctor Details", 115, 38);

    pdf.setFont("", "normal");
    pdf.setFontSize(10);

    // Left Column - Hospital
    pdf.text(
      `Hospital: ${doctor?.hospitalInfo?.name || "-"}`,
      15,
      48
    );

    pdf.text(
      `Address: ${doctor?.hospitalInfo?.address || "-"}`,
      15,
      55
    );

    pdf.text(
      `City: ${doctor?.hospitalInfo?.city || "-"}`,
      15,
      62
    );

    // Right Column - Doctor
    pdf.text(
      `Name: ${doctor?.name || "-"}`,
      115,
      48
    );

    pdf.text(
      `Email: ${doctor?.email || "-"}`,
      115,
      55
    );

    pdf.text(
      `Phone: ${doctor?.phone || "-"}`,
      115,
      62
    );

    pdf.text(
      `Specialization: ${doctorSpecialization}`,
      115,
      69
    );

    pdf.text(
      `Date: ${appointment?.slotStartIso
        ? new Date(appointment.slotStartIso).toLocaleDateString()
        : "-"
      }`,
      115,
      76
    );

    pdf.line(15, 85, 195, 85);

    // Patient Details
    pdf.setFontSize(13);
    pdf.text("Patient Details", 15, 102);

    pdf.setFontSize(10);
    pdf.text(`Name: ${patient?.name || "-"}`, 15, 112);
    pdf.text(`Email: ${patient?.email || "-"}`, 15, 119);
    pdf.text(`Phone: ${patient?.phone || "-"}`, 110, 112);
    pdf.text(`Age: ${patient?.age || "-"}`, 110, 119);
    pdf.text(`Gender: ${patient?.gender || "-"}`, 110, 126);
    pdf.text(`Blood Group: ${patient?.bloodGroup || "-"}`, 15, 126);

    pdf.line(15, 136, 195, 136);

    // Medicines
    pdf.setFontSize(13);
    pdf.text("Medicines", 15, 146);

    let y = 156;

    pdf.setFillColor(30, 58, 138);
    pdf.rect(15, y, 180, 10, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9);
    pdf.text("No.", 18, y + 7);
    pdf.text("Medicine", 32, y + 7);
    pdf.text("Quantity", 95, y + 7);
    pdf.text("When", 125, y + 7);
    pdf.text("Duration", 160, y + 7);

    pdf.setTextColor(0, 0, 0);
    y += 16;

    medicines.forEach((medicine: any, index: number) => {
      pdf.text(String(index + 1), 18, y);
      pdf.text(medicine.name || "-", 32, y, { maxWidth: 55 });
      pdf.text(medicine.qunty || "-", 95, y);
      pdf.text(medicine.frequency || "-", 125, y, { maxWidth: 30 });
      pdf.text(medicine.duration || "-", 160, y);

      y += 10;
    });

    y += 8;

    pdf.line(15, y, 195, y);
    y += 10;

    // Notes
    pdf.setFontSize(13);
    pdf.text("Doctor Notes", 15, y);

    y += 8;
    pdf.setFontSize(10);
    pdf.text(appointment?.notes || "Take medicines as directed.", 15, y, {
      maxWidth: 180,
    });

    // Footer
    pdf.line(15, 260, 195, 260);

    pdf.setFontSize(10);
    pdf.text("Website: www.medicareonline.com", 15, 270);
    pdf.text("Phone: +91 98765 43210", 15, 277);

    const signatureUrl = doctor?.signatureImage;

    if (signatureUrl) {
      const img = new Image();
      img.crossOrigin = "Anonymous";

      img.onload = () => {
        pdf.addImage(img, "PNG", 145, 250, 40, 15);

        pdf.text("Doctor Signature", 150, 272);

        pdf.save(`Prescription-${patient?.name || "Patient"}.pdf`);
      };

      img.src = signatureUrl;
    } else {
      pdf.text("Doctor Signature", 150, 277);
      pdf.line(145, 268, 195, 268);

      pdf.save(`Prescription-${patient?.name || "Patient"}.pdf`);
    }
  };
  //   const handleDownload = async () => {
  //     await new Promise((resolve) => setTimeout(resolve, 300));
  //   const element = document.getElementById("prescription-print-page");

  //   if (!element) {
  //     console.error("Prescription page not found");
  //     return;
  //   }

  //   const canvas = await html2canvas(element, {
  //     scale: 2,
  //     useCORS: true,
  //     backgroundColor: "#ffffff",
  //     onclone: (clonedDoc) => {
  //       const clonedElement = clonedDoc.getElementById(
  //         "prescription-print-page"
  //       );

  //       if (clonedElement) {
  //         clonedElement.querySelectorAll("*").forEach((el) => {
  //           const element = el as HTMLElement;

  //           element.style.color = window.getComputedStyle(el).color;
  //           element.style.backgroundColor =
  //             window.getComputedStyle(el).backgroundColor;
  //           element.style.borderColor =
  //             window.getComputedStyle(el).borderColor;
  //         });
  //       }
  //     },
  //   });

  //   const imgData = canvas.toDataURL("image/png");

  //   const pdf = new jsPDF("p", "mm", "a4");
  //   pdf.addImage(imgData, "PNG", 0, 0, 210, 297);

  //   pdf.save(`Prescription-${appointment?.patientId?.name || "Patient"}.pdf`);
  // };
  return (
    <>
      <span onClick={() => setIsOpen(true)} className="inline-block cursor-pointer">
        {trigger}
      </span>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <Card
            className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader className="border-b bg-gradient-to-r from-green-50 to-blue-50 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-green-100 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-green-700" />
                  </div>

                  <div>
                    <CardTitle className="text-xl font-semibold text-gray-900">
                      Medical Prescription
                    </CardTitle>
                    <p className="text-sm text-gray-500">
                      Appointment prescription details
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={copyToClipboard}>
                    {copied ? (
                      <>
                        <Check className="mr-2 h-4 w-4 text-green-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="max-h-[70vh] overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border bg-white p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <User className="h-4 w-4" />
                    {userType === "doctor" ? "Patient" : "Doctor"}
                  </div>

                  <p className="font-semibold text-gray-900">
                    {otherUser?.name || "N/A"}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {userType === "patient"
                      ? otherUser?.specialization || "Doctor"
                      : otherUser?.age
                        ? `Age: ${otherUser.age}`
                        : "Patient"}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Calendar className="h-4 w-4" />
                    Appointment Date
                  </div>

                  <p className="font-semibold text-gray-900">
                    {formatDate(appointment?.slotStartIso)}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    {appointment?.consultationType || "Consultation"}
                  </p>
                </div>

                <div className="rounded-xl border bg-white p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Stethoscope className="h-4 w-4" />
                    Status
                  </div>

                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                    {appointment?.status || "Completed"}
                  </Badge>
                </div>
              </div>

              <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <ClipboardPlus className="h-5 w-5 text-green-700" />
                  <h3 className="text-lg font-semibold text-green-900">
                    Prescription
                  </h3>
                </div>

                <div className="rounded-xl border bg-white p-4 text-sm leading-7 text-gray-800 whitespace-pre-wrap">
                  {appointment?.prescription || "No prescription available."}
                </div>
              </div>

              {appointment?.notes && (
                <div className="rounded-2xl border bg-gray-50 p-5">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Doctor Notes
                  </h3>

                  <div className="rounded-xl border bg-white p-4 text-sm leading-7 text-gray-700 whitespace-pre-wrap">
                    {appointment.notes}
                  </div>
                </div>
              )}
              {appointment?.medicines && appointment.medicines.length > 0 && (
                <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">
                    Medicines
                  </h3>

                  <div className="space-y-3">
                    {appointment.medicines.map(
                      (medicine: any, index: number) => (
                        <div
                          key={index}
                          className="rounded-xl border bg-white p-4 grid grid-cols-1 md:grid-cols-6 gap-3 text-sm"
                        >
                          <div>
                            <p className="text-gray-500">Medicine</p>
                            <p className="font-semibold">
                              {medicine.name || "-"}
                            </p>
                          </div>

                          <div>
                            <p className="text-gray-500">Dosage</p>
                            <p>{medicine.dosage || "-"}</p>
                          </div>

                          {/* <div>
                            <p className="text-gray-500">Type</p>
                            <p className="capitalize">
                              {medicine.quantityType || "-"}
                            </p>
                          </div> */}

                          <div>
                            <p className="text-gray-500">Quantity</p>
                            <p>{medicine.qunty || "-"}</p>
                          </div>

                          <div>
                            <p className="text-gray-500">When</p>
                            <p>{medicine.frequency || "-"}</p>
                          </div>

                          <div>
                            <p className="text-gray-500">Duration</p>
                            <p>{medicine.duration || "-"}</p>
                          </div>

                          <div className="md:col-span-6">
                            <p className="text-gray-500">Instruction</p>
                            <p>{medicine.instructions || "-"}</p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end border-t pt-4">
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Close
                </Button>
              </div>
            </CardContent >
          </Card >
          <div className="fixed left-[-9999px] top-0 bg-white">
            {/* <PrescriptionPrintPage appointment={appointment} /> */}
          </div>
        </div >
      )}
    </>
  );
};

export default PrescriptionViewModal;
// import { Appointment } from "@/store/appointmentStore";
// import React, { useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
// import { Check, Copy, FileText, X } from "lucide-react";
// import { Button } from "../ui/button";

// interface PrescriptionViewModalProps {
//   appointment: Appointment;
//   userType: "doctor" | "patient";
//   trigger: React.ReactNode;
// }
// const PrescriptionViewModal = ({
//   appointment,
//   userType,
//   trigger,
// }: PrescriptionViewModalProps) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [copied, setCopied] = useState(false);

//   const openModal = () => setIsOpen(true);
//   const closeModal = () => setIsOpen(false);

//   const formateDate = (dateString: string) => {
//     return new Date(dateString).toLocaleDateString("en-US", {
//       year: "numeric",
//       month: "short",
//       day: "numeric",
//     });
//   };

//   const copyToClipboard = async (text: string | undefined) => {
//     try {
//       if (text) {
//         await navigator.clipboard.writeText(text);
//         setCopied(true);
//         setTimeout(() => setCopied(false), 2000);
//       }
//     } catch (error) {
//       console.error("failed to copy", error);
//     }
//   };

//   const otherUser =
//     userType === "doctor" ? appointment?.patientId : appointment?.doctorId;

//   return (
//     <>
//       <span onClick={openModal} style={{ cursor: "pointer" }}>
//         {trigger}
//       </span>

//       {isOpen && (
//         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
//           <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
//             <CardHeader className="flex items-center flex-row justify-between space-y-0 pb-3">
//               <div className="flex items-center space-x-2">
//                 <FileText className="w-5 h-5 text-green-600" />
//                 <CardTitle className="text-lg">Prescription</CardTitle>
//               </div>

//               <div className="flex items-center space-x-">
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={() => copyToClipboard(appointment?.prescription)}
//                   className="flex items-center space-x-1"
//                 >
//                   {copied ? (
//                     <>
//                       <Check className="w-4 h-4" />
//                       <span>Copied!</span>
//                     </>
//                   ) : (
//                     <>
//                       <Copy className="w-4 h-4" />
//                       <span>Copy</span>
//                     </>
//                   )}
//                 </Button>

//                 <Button variant="ghost" size="sm" onClick={closeModal}>
//                   <X className="w-4 h-4" />
//                 </Button>
//               </div>
//             </CardHeader>

//             <CardContent className="space-y-4">
//               <div className="flex justify-between items-start">
//                 <div>
//                   <p className="font-semibold">{otherUser?.name}</p>
//                   <p className="text-sm text-gray-600">
//                     {userType === "patient"
//                       ? otherUser?.specialization
//                       : `Age: ${otherUser?.age}`}
//                   </p>
//                 </div>
//                 <div className="text-right">
//                   <p className="text-sm text-gray-600">
//                     {formateDate(appointment?.slotStartIso)}
//                   </p>
//                   <p className="text-sm text-gray-500">
//                     {appointment.consultationType}
//                   </p>
//                 </div>
//               </div>

//               <div className="border border-green-200 bg-green-50 p-4 rounded-lg">
//                 <h3 className="font-semibold text-green-800 mb-2">
//                   Prescription
//                 </h3>
//                 <div className="bg-white p-3 rounded border text-sm text-gray-800 whitespace-pre-wrap font-mono">
//                   {appointment?.prescription}
//                 </div>
//               </div>

//               {appointment.notes && (
//                 <div className="border border-gray-200 bg-gray-50 p-4 rounded-lg">
//                   <h3 className="font-semibold text-gray-800 mb-2">Notes</h3>
//                   <div className="text-sm  text-gray-700 whitespace-pre-wrap">
//                     {appointment?.notes}
//                   </div>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//         </div>
//       )}
//     </>
//   );
// };

// export default PrescriptionViewModal;
