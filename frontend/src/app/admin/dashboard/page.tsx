"use client";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DashboardStats, MonthlyRevenue, ReportData } from '@/lib/types';
import { getWithAuth } from '@/service/httpService';
import { Calendar, IndianRupee, UserCheck, UserCog, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
const page = () => {
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([]);
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        fetchDashboardData();
    }, []);
    // console.log("Stats", stats);
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await getWithAuth('/admin/dashboard');
            const statsData = response.data?.stats;
            setStats(response.data?.stats || null);
            // console.log("monthlyRevenue", monthlyRevenue);
            setMonthlyRevenue(statsData?.monthlyRevenue || []); setReportData({
                userGrowth: response.data?.stats?.userGrowth || [],
                appointmentStats: response.data?.stats?.appointmentStats || []
            })
            // setLoading(false);

        } catch (error) {
            console.error("Error fetching dashboard data", error);

            setStats(null);
            setMonthlyRevenue([]);
            setReportData({
                userGrowth: [],
                appointmentStats: []
            });
        } finally {
            setLoading(false);
        }
    }

    const formateRevenueData = (data: MonthlyRevenue[]) => {
        return data.map(item => ({
            month: new Date(item._id.year, item._id.month - 1).toLocaleDateString('en-US', { month: 'short' }),
            revenue: item.revenue
        }))
    }

    const formatAppointmentStats = (data: any[]) => {
        return data.map(item => ({
            name: item._id,
            value: item.count
        }))
    }

    const formateUserGrowth = (data: any[]) => {
        return data.map(item => ({
            month: new Date(item._id.year, item._id.month - 1).toLocaleDateString('en-US', { month: 'short' }),
            patients: item.patients,
            doctors: item.doctors

        }))
    }

    if (loading) {
        return (
            <div className=' flex items-center justify-center min-h-screen'>
                <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600'>
                </div>
            </div>
        )
    }

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];


    return (
        <div>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
                {/* patient total */}
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle>
                            Total Patients
                        </CardTitle>
                        <Users className=' h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>
                            {stats?.totalPatients || 0}
                        </div>
                        <p className='text-xs text-muted-foreground'>
                            Registered patients
                        </p>
                    </CardContent>
                </Card>
                {/* doctors total */}
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle>
                            Total Doctors
                        </CardTitle>
                        <UserCheck className=' h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>
                            {stats?.totalDoctors || 0}
                        </div>
                        <p className='text-xs text-muted-foreground'>
                            Registered doctors
                        </p>
                    </CardContent>
                </Card>
                {/* appointments total */}
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle>
                            Total Appointments
                        </CardTitle>
                        <Calendar className=' h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>
                            {stats?.totalAppointments || 0}
                        </div>
                        <p className='text-xs text-muted-foreground'>
                            {stats?.completedAppointments || 0} completed appointments
                        </p>
                    </CardContent>
                </Card>
                {/* revenue total */}
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle>
                            Total Revenue
                        </CardTitle>
                        <IndianRupee className=' h-4 w-4 text-muted-foreground' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>
                            {stats?.totalRevenue || 0}
                        </div>
                        <p className='text-xs text-muted-foreground'>
                            Fron consultation conpleted
                        </p>
                    </CardContent>
                </Card>
            </div>
            {/* chart / graph */}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
                {/*  Monthly Revenue */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Monthly Revenue
                        </CardTitle>
                        <CardDescription>
                            Revenue completed cunsultation for last 6 month
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className='h-80'>
                            <ResponsiveContainer width='100%' height='100%'>
                                <LineChart data={formateRevenueData(monthlyRevenue)}>
                                    <CartesianGrid strokeDasharray='3 3' />
                                    <XAxis dataKey='month' />
                                    <YAxis />
                                    <Tooltip formatter={(value) => [`${value}`, 'Revenue']} />
                                    <Line type='monotone'
                                        dataKey='revenue'
                                        stroke='#2563eb'
                                        strokeWidth={2}
                                        dot={{ fill: '#2563eb' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
                {/* appointment status */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Appointment Status
                        </CardTitle>
                        <CardDescription>
                            Distribution of appointment status
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className='h-80'>
                            <ResponsiveContainer width='100%' height='100%'>
                                <PieChart>
                                    <Pie
                                        data={formatAppointmentStats(reportData?.appointmentStats || [])}
                                        cx='50%'
                                        cy='50%'
                                        labelLine={false}
                                        label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill='#8884d8'
                                        dataKey='value'
                                    >
                                        {formatAppointmentStats(reportData?.appointmentStats || []).map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill= {COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip/>
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card> 
            </div>
            {/* user growth */}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
                 <Card>
                    <CardHeader>
                        <CardTitle>User Growth</CardTitle>
                        <CardDescription>
                            New users registration over 6 month
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className='h-80'>
                            <ResponsiveContainer width='100%' height='100%'>
                                <BarChart data={formateUserGrowth(reportData?.userGrowth || [])}>
                                    <CartesianGrid strokeDasharray='3 3' />
                                    <XAxis dataKey='month' />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey='patients' fill='#8884d8' name='Patients' />
                                    <Bar dataKey='doctors' fill='#82ca9d' name='Doctors' />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
                {/* Quick Action */}
                <Card>
                    <CardHeader>
                        <CardTitle>Quick Action</CardTitle>
                        <CardDescription>Common actions for admin</CardDescription>
                    </CardHeader>
                    <CardContent className='space-y-4'>
                        <Button className='w-full justify-start'
                        variant='outline'
                        onClick={() => router.push('/admin/users')}>
                            <UserCog className='mr-2 h-4 w-4' />
                            Manage all users
                        </Button>
                        <Button className='w-full justify-start'
                        variant='outline'
                        onClick={() => router.push('/admin/payments')}>
                            <UserCog className='mr-2 h-4 w-4' />
                           Process Payment
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default page