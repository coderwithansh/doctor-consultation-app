"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { FileText, Save, X, Plus, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { AlertTitle } from "../ui/alert";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { medicines as indian_medicine } from "@/lib/indian_medicine_data";

interface Medicine {
  id: string;
  name: string;
  dosage: string;
  qunty: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    prescription: string,
    notes: string,
    medicines: Medicine[]
  ) => Promise<void>;
  patientName: string;
  loading?: boolean;
}

const createMedicine = (): Medicine => ({
  id: Math.random().toString(36).substring(2, 9),
  name: "",
  dosage: "",
  qunty: "",
  frequency: "",
  duration: "",
  instructions: "",
});

const PrescriptionModal = ({
  isOpen,
  onClose,
  onSave,
  patientName,
  loading,
}: PrescriptionModalProps) => {
  const [prescription, setPrescription] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState<Medicine[]>([createMedicine()]);
  const [medicineSearch, setMedicineSearch] = useState("");

  const filteredMedicineList = useMemo(() => {
    const search = medicineSearch.toLowerCase().trim();

    return indian_medicine
      .filter((item) => item.name && item.name.trim())
      .filter((item) =>
        search ? item.name.toLowerCase().includes(search) : true
      )
      .slice(0, 30);
  }, [medicineSearch]);

  if (!isOpen) return null;

  const handleMedicineChange = (
    index: number,
    field: keyof Medicine,
    value: string
  ) => {
    const updated = [...medicines];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    setMedicines(updated);
  };

  const addMedicine = () => {
    setMedicines([...medicines, createMedicine()]);
  };

  const removeMedicine = (index: number) => {
    const updated = medicines.filter((_, i) => i !== index);
    setMedicines(updated.length ? updated : [createMedicine()]);
  };

  const handleSave = async () => {
    try {
      const finalMedicines = medicines
        .filter((m) => m.name.trim())
        .map((m) => ({
          id: m.id,
          name: m.name,
          dosage: m.dosage,
          qunty: m.qunty,
          frequency: m.frequency,
          duration: m.duration,
          instructions: m.instructions,
        }));
      console.log("FINAL MEDICINES:", finalMedicines);
      await onSave(prescription, notes, finalMedicines);

      setPrescription("");
      setNotes("");
      setMedicines([createMedicine()]);
    } catch (error) {
      console.error("Failed to save prescription", error);
    }
  };

  const handleClose = () => {
    setPrescription("");
    setNotes("");
    setMedicines([createMedicine()]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <CardTitle>Complete Consultation</CardTitle>
          </div>

          <Button variant="ghost" size="sm" onClick={handleClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg">
            <AlertTitle className="w-5 h-5 text-blue-600 mt-0.5" />

            <div>
              <h3 className="font-semibold text-blue-900">
                Confirm Consultation Completion
              </h3>
              <p className="text-sm text-blue-700 mt-1">
                Are you sure you want to mark the consultation with{" "}
                <strong>{patientName}</strong> as completed?
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-blue-900">
                Medicines
              </h3>

              <Button type="button" size="sm" onClick={addMedicine}>
                <Plus className="w-4 h-4 mr-1" />
                Add Medicine
              </Button>
            </div>

            <div className="space-y-4">
              {medicines.map((medicine, index) => (
                <div
                  key={medicine.id}
                  className="rounded-xl border bg-white p-4 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-gray-700">
                      Medicine #{index + 1}
                    </h4>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMedicine(index)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div className="space-y-1">
                      <Label>Medicine Name</Label>

                      <Select
                        value={medicine.name}
                        onValueChange={(value) =>
                          handleMedicineChange(index, "name", value)
                        }
                        onOpenChange={() => setMedicineSearch("")}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Medicine" />
                        </SelectTrigger>

                        <SelectContent>
                          <div className="p-2 sticky top-0 bg-white z-10">
                            <Input
                              placeholder="Search medicine..."
                              value={medicineSearch}
                              onChange={(e) =>
                                setMedicineSearch(e.target.value)
                              }
                              onKeyDown={(e) => e.stopPropagation()}
                            />
                          </div>

                          {filteredMedicineList.map((item) => (
                            <SelectItem key={item.id} value={item.name}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label>Dosage</Label>
                      <Input
                        value={medicine.dosage}
                        onChange={(e) =>
                          handleMedicineChange(index, "dosage", e.target.value)
                        }
                        placeholder="500mg"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label>Medicine Quantity</Label>

                      <Input
                        value={medicine.qunty}
                        onChange={(e) =>
                          handleMedicineChange(index, "qunty", e.target.value)
                        }
                        placeholder="Enter quantity (e.g. 1 capsule, 5ml)"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label>When</Label>
                      <Input
                        value={medicine.frequency}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "frequency",
                            e.target.value
                          )
                        }
                        placeholder="Morning"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label>Duration</Label>
                      <Input
                        value={medicine.duration}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "duration",
                            e.target.value
                          )
                        }
                        placeholder="5 days"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label>Instruction</Label>
                      <Input
                        value={medicine.instructions}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "instructions",
                            e.target.value
                          )
                        }
                        placeholder="After food"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prescription" className="text-sm font-medium">
              Prescription <span className="text-red-500">*</span>
            </Label>

            <Textarea
              id="prescription"
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
              placeholder="Enter prescription details..."
              rows={6}
              className="min-h-[120px]"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium">
              Additional Notes Optional
            </Label>

            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes..."
              rows={4}
              className="min-h-[120px]"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>

            <Button
              onClick={handleSave}
              disabled={!prescription.trim() || loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save to Complete
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrescriptionModal;