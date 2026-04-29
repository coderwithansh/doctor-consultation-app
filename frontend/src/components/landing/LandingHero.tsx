"use client";
import React from 'react'
import { Button } from '../ui/button'
import Link from 'next/link';
import { healthcareCategories } from '@/lib/constant';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

const LandingHero = () => {
     const {isAuthenticated} = useAuthStore();// Replace with actual authentication logic
      
    const router = useRouter();

    const hendleBookConsultation= () => {
        if (isAuthenticated) {
            router.push('/doctor-list')
        } else {
            router.push('/signup/patient')
        }
    }
    const hendleCategotyClick = (categotyTitle: string) => {
        if(isAuthenticated){
            router.push(`/doctor-list?category=${categotyTitle}`)
        }else{
            router.push('signup/patient')
        }
    }
    return (
        <section className='py-20 px-4 bg-gradient-to-br from-blue-50 to-white-100'>
            <div className='cotainer mx-auto text-center'>
                <h1 className='text-5xl md:text-6xl font-bold text-blue-900 leading-tight mb-6'>
                    Welcome to Our Platform<br />
                    <span>
                        Doctor's listen - to you
                    </span>
                </h1>
                <p className='text-xl text-gray-600 mb-8 max-w-2xl mx-auto'>
                    Online primary care that's affordable, accessible, and personalized. Book a consultation with our licensed doctors today and get the care you deserve, right from the comfort of your home.
                </p>
                <div className='flex flex-col sm:flex-row justify-center gap-4 mb-12'>
                    <Button size="lg"
                    onClick={hendleBookConsultation} 
                    className='bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 to-blue-800 rounded-full px-8 py-3 text-lg'>
                        Book a video visit
                    </Button>
                    <Link href="/login/doctor">
                        <Button size="lg" variant="outline" className='w-fullborder-blue-600  text-blue-600 hover:bg-blue-50 rounded-full px-8 py-3 text-lg'>
                            Login as Doctor
                        </Button>
                    </Link>
                </div>
                {/* healthcare category */}
                <section className='py-6'>
                    <div className='container mx-auto px-4'>
                        <div className='flex justify-center items-center overflow-x-auto gap-6 pd-2 scrollbar-hide mx-auto'>
                            {healthcareCategories.map((category) => (
                                <button
                                    key={category.id}
                                    className='flex flex-col items-center min-w-[100px] group transition-transform'
                                    onClick={() => hendleCategotyClick(category.title)}
                                >
                                    <div className={`w-12 h-12 ${category.color} rounded-2xl flex items-center justify-center mb-2 group-hover:shadow-xl transition-all duration-200`}>
                                        <svg className='w-6 h-6 text-white ' fill='currentColor' viewBox="0 0 24 24" >
                                            <path d={category.icon} />
                                        </svg>
                                    </div>
                                    <span className='text-xs font-medium text-blue-900 text-center leading-tight group-hover:text-blue-600'>
                                        {category.title}
                                    </span>
                                </button>
                            ))}
                        </div>

                    </div>
                </section>

                {/* Trust Indicator */}

                <div className='flex flex-wrap justify-center items-center gap-8 text-sm text-gray-600'>
                    <div className='flex items-center space-x-2'>
                        <div className='w-2 h-2 bg-green-500 rounded-full'>
                        </div>
                        <span>100+ Certified Doctors</span>
                    </div>
                    <div className='flex items-center space-x-2'>
                        <div className='w-2 h-2 bg-green-500 rounded-full'>
                        </div>
                        <span>500+ Happy Patients</span>
                    </div>
                    <div className='flex items-center space-x-2'>
                        <div className='w-2 h-2 bg-green-500 rounded-full'>
                        </div>
                        <span>24/7 Available</span>
                    </div>
                </div>

            </div>
        </section>
    )
}

export default LandingHero