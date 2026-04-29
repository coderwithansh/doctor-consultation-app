"use client";
import { useAuthStore } from '@/store/authStore';
import { Phone, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { ChangeEvent, useState } from 'react'
import { Card, CardContent } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { Textarea } from '../ui/textarea';

interface EmergencyContact {
  name?: string;
  phone?: string;
  relationship: string;
}
interface MedicalHistory {
  allergies: string;
  currentMedications: string;
  chronicConditions: string;
}

interface PatientOnboardingData {
  phone: string;
  dob: string;
  gender: string;
  bloodGroup?: string;
  emergencyContact: EmergencyContact;
  medicalHistory: MedicalHistory;
}
const PatientOnboardingForm = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [formData, setFormData] = useState<PatientOnboardingData>({
    phone: '',
    dob: '',
    gender: '',
    bloodGroup: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: '',
    },
    medicalHistory: {
      allergies: '',
      currentMedications: '',
      chronicConditions: '',
    },
  });
  const { updateProfile, user, loading } = useAuthStore();
  const router = useRouter();
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }
  const handleSelectChange = (name: string, value: string): void => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }
  const handleEmergencyContactChange = (field: keyof EmergencyContact, value: string): void => {
    setFormData((prev) => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact,
        [field]: value,
      },
    }));
  }
  const handleMedicalHistoryChange = (field: keyof MedicalHistory, value: string): void => {
    setFormData((prev) => ({
      ...prev,
      medicalHistory: {
        ...prev.medicalHistory,
        [field]: value,
      },
    }));
  }
  const handleSubmit = async (): Promise<void> => {
    try {
      await updateProfile({
        Phone: formData.phone,
        dob: formData.dob,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        emergencyContact: formData.emergencyContact,
        medicalHistory: formData.medicalHistory,
      });
      router.push('/')
    } catch (error) {
      console.error('Profile update failed:', error);
    }
  }
  const handleNext = (): void => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  }
  const handlePrevious = (): void => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }
  return (
    <div className='w-full max-w-2xl mx-auto'>
      <div className='text-center mb-8'>
        <h1 className='text-3xl font-bold text-gray-900 mb-2'>Welcome {user?.name || 'Patient'}, thank you for joining  {process.env.NEXT_PUBLIC_WEB_NAME}</h1>
        <p className='text-gray-600'>Please fill out the following form in order to begin scheduling appointments. This is the process for scheduling appointments. In order to schedule appointments, we need some information from you.</p>
      </div>
      {/* progress bar */}
      <div className='flex items-center justify-center mb-8'>
        <div className='flex items-center'>
          {[1, 2, 3].map((step) => (
            <React.Fragment key={step}>
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${currentStep >= step ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300 text-gray-400'}`}>
                {step}
              </div>
              {step < 3 && (
                <div className={`w-20 h-1 ${currentStep > step ? 'bg-blue-600' : 'bg-gray-300'}`}>

                </div>
              )}
            </React.Fragment>
          ))}

        </div>
      </div>

      <Card className='shadow-lg'>
        <CardContent className='p-8'>
          {/* step 1 */}
          {currentStep === 1 && (
            <div className='space-y-6'>
              <div className='flex items-center space-x-2 mb-6'>
                <User className='w-5 h-5 text-blue-600' />
                <h2 className='text-xl font-semibold'>Personal Information</h2>
              </div>


              <div className='grid md:grid-cols-2 gap-6'>
                {/* phone */}
                <div className='space-y-2'>
                  <Label htmlFor='phone' className="flex items-center gap-0.5">
                    Phone Number<sup className='mt-1 text-red-500'>*</sup>
                  </Label>
                  <Input
                    id='phone'
                    name='phone'
                    type='tel'
                    value={formData.phone}
                    placeholder='+91 9876543210'
                    onChange={handleInputChange}
                    required
                  />
                </div>

                {/* date of birth */}
                <div className='space-y-2'>
                  <Label htmlFor='dob' className="flex items-center gap-0.5">
                    Date of Birth
                    <sup className='mt-1 text-red-500'>*</sup>
                  </Label>
                  <Input
                    id='dob'
                    name='dob'
                    type='date'
                    value={formData.dob}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='gender' className="flex items-center gap-0.5">
                    Gender
                    <sup className='mt-1 text-red-500'>*</sup>
                  </Label>
                  <Select value={formData.gender} onValueChange={
                    (value) => handleSelectChange('gender', value)}
                    required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* blood group */}
                <div className='space-y-2'>
                  <Label htmlFor='bloodGroup' className="flex items-center gap-0.5">
                    Blood Group
                  </Label>
                  <sup className='mt-1 text-red-500'>*</sup>
                  <Select value={formData.bloodGroup} onValueChange={
                    (value) => handleSelectChange('bloodGroup', value)}
                    required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Blood Group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

            </div>
          )}


          {/* step 2 */}

          {currentStep === 2 && (
            <div className='space-y-6'>
              <div className='flex items-center space-x-2 mb-6'>
                <Phone className='w-5 h-5 text-blue-600' />
                <h2 className='text-xl font-semibold'>Emergency Contact</h2>
              </div>
              <Alert>
                <AlertDescription>
                  This information will be used to contact someone in case of an emergency. Please provide accurate information.
                </AlertDescription>
              </Alert>
              <div className='grid md:grid-cols-2 gap-6'>

                {/* emergency contact name */}

                <div className='space-y-2 md:col-span-2'>
                  <Label htmlFor='emergencyName' className="flex items-center gap-0.5">
                    Emergency Contact Name
                  </Label>
                  <sup className='mt-1 text-red-500'>*</sup>
                  <Input
                    id='emergencyName'
                    name='emergencyName'
                    type='text'
                    value={formData.emergencyContact.name}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => handleEmergencyContactChange('name', e.target.value)}
                    placeholder='Full Name'
                    required
                  />
                </div>


                {/* emergency contact phone */}

                <div className='space-y-2 md:col-span-2'>
                  <Label htmlFor='emergencyPhone' className="flex items-center gap-0.5">
                    Emergency Contact Phone
                  </Label>
                  <sup className='mt-1 text-red-500'>*</sup>
                  <Input
                    id='emergencyPhone'
                    name='emergencyPhone'
                    type='text'
                    value={formData.emergencyContact.phone}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => handleEmergencyContactChange('phone', e.target.value)}
                    placeholder='+91 9876543210'
                    required
                  />
                </div>

                {/* emergency contact relationship */}
                <div className='space-y-2'>
                  <Label htmlFor='relationship' className="flex items-center gap-0.5">
                    Relationship with Emergency Contact
                  </Label>
                  <Select value={formData.emergencyContact.relationship}
                    onValueChange={
                      (value) => handleEmergencyContactChange('relationship', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spouse">Spouse</SelectItem>
                      <SelectItem value="parent">Parent</SelectItem>
                      <SelectItem value="child">Child</SelectItem>
                      <SelectItem value="sibling">Sibling</SelectItem>
                      <SelectItem value="friend">Friend</SelectItem>
                      <SelectItem value="relative">Relative</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* step 3 */}

          {currentStep === 3 && (
            <div className='space-y-6'>
              <div className='flex items-center space-x-2 mb-6'>
                <Phone className='w-5 h-5 text-blue-600' />
                <h2 className='text-xl font-semibold'>Medical Information</h2>
              </div>
              <Alert>
                <AlertDescription>
                  This information will be used to provide you with better healthcare services. Please provide accurate information.
                </AlertDescription>
              </Alert>
              <div className='space-y-6'>
                <div className='space-y-2'>
                  <Label htmlFor='allergies'>Known Allergies</Label>
                  <Textarea
                    id='allergies'
                    name='allergies'
                    value={formData.medicalHistory.allergies}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                      handleMedicalHistoryChange('allergies', e.target.value)}
                    placeholder='List any known allergies (e.g., penicillin, peanuts, Dust (or write "none" if none allergies or write "other" if other allergies)) etc.)'
                    rows={3}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='chronicConditions'>Chronic Conditions</Label>
                  <Textarea
                    id='chronicConditions'
                    name='chronicConditions'
                    value={formData.medicalHistory.chronicConditions}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                      handleMedicalHistoryChange('chronicConditions', e.target.value)}
                    placeholder='List any chronic conditions (e.g., diabetes, asthma, heart disease (or write "none" if none allergies or write "other" if other allergies)))'
                    rows={3}
                  />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='currentMedications'>Current Medications</Label>
                  <Textarea
                    id='currentMedications'
                    name='currentMedications'
                    value={formData.medicalHistory.currentMedications}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                      handleMedicalHistoryChange('currentMedications', e.target.value)}
                    placeholder='eg.., Diabetes, Hypertension, asthma (or write "none" if none allergies or write "other" if other allergies)) etc.'
                    rows={3}
                  />
                </div>
              </div>

            </div>
          )}
          <div className='flex justify-between pt-8'>
            <Button
              type='button'
              variant='outline'
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button
                type='button'
                onClick={handleNext}
                disabled={
                  (currentStep === 1 &&
                    (!formData.phone || !formData.dob || !formData.gender) ||
                    (currentStep === 2 &&
                      (!formData.emergencyContact.name || !formData.emergencyContact.phone || !formData.emergencyContact.relationship) ||
                      (currentStep === 3 &&
                        (!formData.medicalHistory.allergies || !formData.medicalHistory.currentMedications || !formData.medicalHistory.chronicConditions))))
                }
              >
                Next
              </Button>
            ) : (
              <Button
                type='button'
                onClick={handleSubmit}
                disabled={loading}
                className='bg-green-600 hover:bg-green-700'
              >
                {loading ? 'Completing setup...' : 'Completing profile'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PatientOnboardingForm