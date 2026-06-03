"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/landing/Header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, FileText, Phone, Shield, Save } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import { userAuthStore } from "@/store/authStore";

const PatientSettingsPage = () => {
  const { user, fetchProfile, updateProfile, loading } = userAuthStore();

  const [activeSection, setActiveSection] = useState("profile");

  const [formData, setFormData] = useState<any>({
    name: "",
    phone: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    medicalHistory: {
      allergies: "",
      currentMedications: "",
      chronicConditions: "",
    },
    emergencyContact: {
      name: "",
      phone: "",
      relationship: "",
    },
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        dob: user.dob ? new Date(user.dob).toISOString().split("T")[0] : "",
        gender: user.gender?.trim().toLowerCase() || "",
        bloodGroup: user.bloodGroup || "",
        medicalHistory: {
          allergies: user.medicalHistory?.allergies || "",
          currentMedications: user.medicalHistory?.currentMedications || "",
          chronicConditions: user.medicalHistory?.chronicConditions || "",
        },
        emergencyContact: {
          name: user.emergencyContact?.name || "",
          phone: user.emergencyContact?.phone || "",
          relationship: user.emergencyContact?.relationship || "",
        },
      });
    }
  }, [user]);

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

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      await fetchProfile();
      toast.success("Patient settings updated successfully");
    } catch (error) {
      toast.error("Failed to update settings");
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    try {
      // yaha apna patient password API call lagana
      // await changePatientPassword(passwordData);

      toast.success("Password changed successfully");

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error("Password change failed");
    }
  };

  const sidebarItems = [
    { id: "profile", label: "Profile Information", icon: User },
    { id: "medical", label: "Medical History", icon: FileText },
    { id: "emergency", label: "Emergency Contact", icon: Phone },
    { id: "security", label: "Security", icon: Shield },
  ];

  const renderProfileSection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Full Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => handleInputChange("name", e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Phone Number</Label>
        <Input
          value={formData.phone}
          onChange={(e) => handleInputChange("phone", e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Date of Birth</Label>
        <Input
          type="date"
          value={formData.dob}
          onChange={(e) => handleInputChange("dob", e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Gender</Label>
        <Select
          value={formData.gender}
          onValueChange={(value) => handleInputChange("gender", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Blood Group</Label>
        <Select
          value={formData.bloodGroup}
          onValueChange={(value) => handleInputChange("bloodGroup", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select blood group" />
          </SelectTrigger>

          <SelectContent>
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
              (group) => (
                <SelectItem key={group} value={group}>
                  {group}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const renderMedicalSection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Allergies</Label>
        <Textarea
          rows={3}
          value={formData.medicalHistory.allergies}
          onChange={(e) =>
            handleInputChange("medicalHistory.allergies", e.target.value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Current Medications</Label>
        <Textarea
          rows={3}
          value={formData.medicalHistory.currentMedications}
          onChange={(e) =>
            handleInputChange(
              "medicalHistory.currentMedications",
              e.target.value
            )
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Chronic Conditions</Label>
        <Textarea
          rows={3}
          value={formData.medicalHistory.chronicConditions}
          onChange={(e) =>
            handleInputChange(
              "medicalHistory.chronicConditions",
              e.target.value
            )
          }
        />
      </div>
    </div>
  );

  const renderEmergencySection = () => (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <Label>Emergency Contact Name</Label>
        <Input
          value={formData.emergencyContact.name}
          onChange={(e) =>
            handleInputChange("emergencyContact.name", e.target.value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Emergency Contact Phone</Label>
        <Input
          value={formData.emergencyContact.phone}
          onChange={(e) =>
            handleInputChange("emergencyContact.phone", e.target.value)
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Relationship</Label>
        <Input
          value={formData.emergencyContact.relationship}
          onChange={(e) =>
            handleInputChange(
              "emergencyContact.relationship",
              e.target.value
            )
          }
        />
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
      case "medical":
        return renderMedicalSection();
      case "emergency":
        return renderEmergencySection();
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
              Manage your patient profile and account settings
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

export default PatientSettingsPage;