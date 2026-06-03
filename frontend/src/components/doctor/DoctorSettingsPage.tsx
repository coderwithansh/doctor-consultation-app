"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/landing/Header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  CalendarDays,
  IndianRupee,
  Shield,
  Clock,
  Save,
  Plus,
  X,
} from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import { useDoctorStore } from "@/store/doctorStore";

const DoctorSettingsPage = () => {
  const {
    currentDoctor,
    fetchDoctorProfile,
    updateDoctorSettings,
    changePassword,
    loading,
  } = useDoctorStore();

  const [activeSection, setActiveSection] = useState("profile");

  const [formData, setFormData] = useState<any>({
    name: "",
    specialization: "",
    qualification: "",
    experience: 0,
    about: "",
    fees: 0,
    hospitalInfo: {
      name: "",
      address: "",
      city: "",
    },
    availabilityRange: {
      startDate: "",
      endDate: "",
      excludedWeekdays: [],
    },
    dailyTimeRanges: [],
    slotDurationMinutes: 30,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetchDoctorProfile();
  }, [fetchDoctorProfile]);

  useEffect(() => {
    if (currentDoctor) {
      setFormData({
        name: currentDoctor.name || "",
        specialization: currentDoctor.specialization || "",
        qualification: currentDoctor.qualification || "",
        experience: currentDoctor.experience || 0,
        about: currentDoctor.about || "",
        fees: currentDoctor.fees || 0,
        hospitalInfo: {
          name: currentDoctor.hospitalInfo?.name || "",
          address: currentDoctor.hospitalInfo?.address || "",
          city: currentDoctor.hospitalInfo?.city || "",
        },
        availabilityRange: {
          startDate: currentDoctor.availabilityRange?.startDate || "",
          endDate: currentDoctor.availabilityRange?.endDate || "",
          excludedWeekdays:
            currentDoctor.availabilityRange?.excludedWeekdays || [],
        },
        dailyTimeRanges: currentDoctor.dailyTimeRanges || [],
        slotDurationMinutes: currentDoctor.slotDurationMinutes || 30,
      });
    }
  }, [currentDoctor]);

  const handleInputChange = (field: string, value: any) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      setFormData((prev: any) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleArrayChange = (
    field: string,
    index: number,
    subField: string,
    value: any
  ) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: prev[field].map((item: any, i: number) =>
        i === index ? { ...item, [subField]: value } : item
      ),
    }));
  };

  const addTimeRange = () => {
    setFormData((prev: any) => ({
      ...prev,
      dailyTimeRanges: [
        ...prev.dailyTimeRanges,
        { start: "09:00", end: "17:00" },
      ],
    }));
  };

  const removeTimeRange = (index: number) => {
    setFormData((prev: any) => ({
      ...prev,
      dailyTimeRanges: prev.dailyTimeRanges.filter(
        (_: any, i: number) => i !== index
      ),
    }));
  };

  const handleWeekdayToggle = (weekday: number) => {
    const excludedWeekdays = [
      ...formData.availabilityRange.excludedWeekdays,
    ];

    const index = excludedWeekdays.indexOf(weekday);

    if (index > -1) {
      excludedWeekdays.splice(index, 1);
    } else {
      excludedWeekdays.push(weekday);
    }

    handleInputChange("availabilityRange.excludedWeekdays", excludedWeekdays);
  };

  const handleSave = async () => {
    try {
      await updateDoctorSettings(formData);
      await fetchDoctorProfile();
      toast.success("Settings updated successfully");
    } catch (error) {
      toast.error("Failed to update settings");
    }
  };

  const handlePasswordChange = async () => {
    try {
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error("New password and confirm password do not match");
        return;
      }

      await changePassword(passwordData);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      toast.success("Password changed successfully");
    } catch (error) {
      toast.error("Password change failed");
    }
  };

  const sidebarItems = [
    { id: "profile", label: "Profile Information", icon: User },
    { id: "professional", label: "Professional Info", icon: IndianRupee },
    { id: "hospital", label: "Hospital Info", icon: Clock },
    { id: "availability", label: "Availability", icon: CalendarDays },
    { id: "security", label: "Security", icon: Shield },
  ];

  const renderProfileSection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Doctor Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => handleInputChange("name", e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>About Doctor</Label>
        <Textarea
          rows={4}
          value={formData.about}
          onChange={(e) => handleInputChange("about", e.target.value)}
        />
      </div>
    </div>
  );

  const renderProfessionalSection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Specialization</Label>
        <Input
          value={formData.specialization}
          onChange={(e) =>
            handleInputChange("specialization", e.target.value)
          }
          placeholder="Cardiologist"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Qualification</Label>
        <Input
          value={formData.qualification}
          onChange={(e) =>
            handleInputChange("qualification", e.target.value)
          }
          placeholder="MBBS, MD"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Experience Years</Label>
        <Input
          type="number"
          value={formData.experience}
          onChange={(e) =>
            handleInputChange("experience", Number(e.target.value))
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Consultation Fee ₹</Label>
        <Input
          type="number"
          value={formData.fees}
          onChange={(e) => handleInputChange("fees", Number(e.target.value))}
        />
      </div>
    </div>
  );

  const renderHospitalSection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Hospital / Clinic Name</Label>
        <Input
          value={formData.hospitalInfo.name}
          onChange={(e) =>
            handleInputChange("hospitalInfo.name", e.target.value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Address</Label>
        <Textarea
          rows={3}
          value={formData.hospitalInfo.address}
          onChange={(e) =>
            handleInputChange("hospitalInfo.address", e.target.value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>City</Label>
        <Input
          value={formData.hospitalInfo.city}
          onChange={(e) =>
            handleInputChange("hospitalInfo.city", e.target.value)
          }
        />
      </div>
    </div>
  );

  const renderAvailabilitySection = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label>Available From</Label>
          <Input
            type="date"
            value={formData.availabilityRange.startDate}
            onChange={(e) =>
              handleInputChange("availabilityRange.startDate", e.target.value)
            }
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Available Until</Label>
          <Input
            type="date"
            value={formData.availabilityRange.endDate}
            onChange={(e) =>
              handleInputChange("availabilityRange.endDate", e.target.value)
            }
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Excluded Weekdays</Label>

        <div className="flex flex-wrap gap-3">
          {[
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ].map((day, index) => (
            <label key={index} className="flex items-center gap-2">
              <Checkbox
                checked={formData.availabilityRange.excludedWeekdays.includes(
                  index
                )}
                onCheckedChange={() => handleWeekdayToggle(index)}
              />
              <span className="text-sm">{day}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Daily Time Ranges</Label>

        <div className="space-y-3">
          {formData.dailyTimeRanges.map((timeRange: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                type="time"
                value={timeRange.start}
                onChange={(e) =>
                  handleArrayChange(
                    "dailyTimeRanges",
                    index,
                    "start",
                    e.target.value
                  )
                }
              />

              <span>to</span>

              <Input
                type="time"
                value={timeRange.end}
                onChange={(e) =>
                  handleArrayChange(
                    "dailyTimeRanges",
                    index,
                    "end",
                    e.target.value
                  )
                }
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeTimeRange(index)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}

          <Button type="button" variant="outline" size="sm" onClick={addTimeRange}>
            <Plus className="w-4 h-4 mr-2" />
            Add Time Range
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Slot Duration</Label>
        <Select
          value={String(formData.slotDurationMinutes)}
          onValueChange={(value) =>
            handleInputChange("slotDurationMinutes", Number(value))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select duration" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="15">15 Minutes</SelectItem>
            <SelectItem value="20">20 Minutes</SelectItem>
            <SelectItem value="30">30 Minutes</SelectItem>
            <SelectItem value="45">45 Minutes</SelectItem>
            <SelectItem value="60">60 Minutes</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderSecuritySection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Current Password</Label>
        <Input
          type="password"
          value={passwordData.currentPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              currentPassword: e.target.value,
            })
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>New Password</Label>
        <Input
          type="password"
          value={passwordData.newPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              newPassword: e.target.value,
            })
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Confirm Password</Label>
        <Input
          type="password"
          value={passwordData.confirmPassword}
          onChange={(e) =>
            setPasswordData({
              ...passwordData,
              confirmPassword: e.target.value,
            })
          }
        />
      </div>

      <Button onClick={handlePasswordChange} disabled={loading}>
        {loading ? "Updating..." : "Change Password"}
      </Button>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "profile":
        return renderProfileSection();
      case "professional":
        return renderProfessionalSection();
      case "hospital":
        return renderHospitalSection();
      case "availability":
        return renderAvailabilitySection();
      case "security":
        return renderSecuritySection();
      default:
        return renderProfileSection();
    }
  };

  return (
    <>
      <ToastContainer />
      <Header showDashboardNav={true} />

      <div className="min-h-screen bg-gray-50 pt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-500 mt-1">
              Manage your doctor profile and consultation settings
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <div className="space-y-2">
                {sidebarItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeSection === item.id
                        ? "bg-blue-100 text-blue-600 border border-blue-200"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3">
              <Card>
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold capitalize">
                      {
                        sidebarItems.find((item) => item.id === activeSection)
                          ?.label
                      }
                    </h2>

                    {activeSection !== "security" && (
                      <Button onClick={handleSave} disabled={loading}>
                        <Save className="w-4 h-4 mr-2" />
                        {loading ? "Saving..." : "Save Changes"}
                      </Button>
                    )}
                  </div>

                  {renderContent()}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DoctorSettingsPage;