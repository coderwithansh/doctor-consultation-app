"use client";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PaymentRecord } from '@/lib/types';
import { getWithAuth, postWithAuth, putWithAuth } from '@/service/httpService';
import { formatDate, set } from 'date-fns';
import { se } from 'date-fns/locale';
import { AlertCircle, Calendar, CheckCircle, Clock, CreditCard, Divide, Flag, IndianRupee, Mail, TrendingUp, User, User2, X } from 'lucide-react';
import Script from 'next/script';
import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast';

const page = () => {
    const [payments, setPayments] = useState<PaymentRecord[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalPlatformFees, setTotalPlatformFees] = useState(0);
    // const [totalConsultationFees, setTotalConsultationFees] = useState(0);
    const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
    const [showPayoutModal, setShowPayoutModal] = useState(false);
    const [processingPayment, setProcessingPayment] = useState(false);

    useEffect(() => {
        fetchPayments();
    }, [])
    const fetchPayments = async () => {
        try {
            const response = await getWithAuth('/admin/payments');
            setPayments(response.data);

            // Calculate total revenue, platform fees, and consultation fees
            const total = response.data.reduce((sum: number, Payment: PaymentRecord) => sum + Payment.totalAmount, 0);
            setTotalRevenue(total);
            // calulate platform fees
            const platformFees = response.data.reduce((sum: number, Payment: PaymentRecord) => sum + Payment.platformFees, 0);
            setTotalPlatformFees(platformFees);
        } catch (error) {
            console.error("Error fetching payments", error);
        } finally {
            setLoading(false);
        }
    }

    // const handleProcessPayout = async (appointmentId: string, payoutStatus: string) => {
    //     try {
    //         setProcessingPayment(true);
    //         if (payoutStatus === 'Paid') {
    //             const responce = await putWithAuth(`/admin/payments/${appointmentId}/payout`, {
    //                 payoutStatus: "Paid"
    //             })
    //             toast.success(responce.data.message || "Payout processed successfully");
    //         } else {
    //             await putWithAuth(`/admin/payments/${appointmentId}/payout`, {
    //                 payoutStatus: "Cancelled"
    //             })
    //             toast.success("Payout cancelled successfully");

    //         }

    //         await fetchPayments();
    //         setShowPayoutModal(false);
    //         setSelectedPayment(null);
    //         setProcessingPayment(false);
    //     } catch (error: any) {
    //         const errorMessage = error?.response?.data?.messaage || error?.message || "Failed to process payout";
    //         toast.error(errorMessage);
    //     }
    // }
    // PROCESS PAYOUT
    const handleProcessPayout = async (appointmentId: string, payoutStatus: string) => {
        try {
            setProcessingPayment(true);
            // CREATE RAZORPAY ORDER
            const response = await postWithAuth("/admin/create-payout-order", { appointmentId, });

            const options = {
                key: response.data.key,
                amount: response.data.amount * 100,
                currency: "INR",
                name: "Doctor Payout",
                description: "Doctor Consultation Payment",
                order_id: response.data.orderId,

                handler: async function (paymentResponse: any) {
                    try {
                        // UPDATE PAYOUT STATUS
                        const payoutResponse = await putWithAuth(`/admin/payments/${appointmentId}/payout`,
                            {
                                payoutStatus: "Paid",
                                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                            }
                        );
                        toast.success(
                            payoutResponse.data.message ||
                            "Doctor payment successful"
                        );
                        // REFRESH DATA
                        await fetchPayments();
                        // CLOSE MODAL
                        setShowPayoutModal(false);
                        setSelectedPayment(null);
                    } catch (error: any) {
                        toast.error(
                            error?.response?.data?.message ||
                            "Failed to update payout"
                        );
                    }
                },
                modal: {
                    ondismiss: function () {
                        setProcessingPayment(false);
                    },
                },
                theme: {
                    color: "#2563eb",
                },
            };
            // CHECK HERE
            if (!(window as any).Razorpay) {
                toast.error("Razorpay SDK failed to load");
                return;
            }
            const razorpay = new (window as any).Razorpay(options);
            razorpay.open();
        } catch (error: any) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Payment failed"
            );
        } finally {
            setProcessingPayment(false);
        }
    };

    const handleCancelPayout = async () => {
        if (!selectedPayment) return;
        await handleProcessPayout(selectedPayment._id, "Cancelled");
    }

    const openPayoutModal = (payment: PaymentRecord) => {
        setSelectedPayment(payment);
        setShowPayoutModal(true);
    }

    const formetCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
        }).format(amount);
    }
    if (loading) {
        return (
            <div className=' flex items-center justify-center min-h-screen'>
                <div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600'>
                </div>
            </div>
        )
    }
    return (
        <div>
            <Script
                src="https://checkout.razorpay.com/v1/checkout.js"
                strategy="lazyOnload"
            />
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-6'>

                {/* Filter Users */}
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle className='text-sm font-medium'>
                            Filter Users
                        </CardTitle>
                        <IndianRupee className='text-muted-foreground h-4 w-4' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>{formetCurrency(totalRevenue)}</div>
                        <p className='text-xs text-muted-foreground'>From {payments.length} completed consultation</p>
                    </CardContent>
                </Card>

                {/* Total Revenue */}

                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle className='text-sm font-medium'>
                            Completed Consultation
                        </CardTitle>
                        <TrendingUp className='text-muted-foreground h-4 w-4' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold'>{payments.length}</div>
                        <p className='text-xs text-muted-foreground'>Total completed appointments</p>
                    </CardContent>
                </Card>

                {/* total platform fees */}
                <Card>
                    <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                        <CardTitle className='text-sm font-medium'>
                            Total Platform Fees
                        </CardTitle>
                        <CreditCard className='text-muted-foreground h-4 w-4' />
                    </CardHeader>
                    <CardContent>
                        <div className='text-2xl font-bold text-orange-600'>{formetCurrency(totalPlatformFees)}</div>
                        <p className='text-xs text-muted-foreground'>Total plateform revenue</p>
                    </CardContent>
                </Card>
            </div>
            {/* table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Payment Records
                    </CardTitle>
                    <CardDescription>
                        All completed consultation and their payments
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className='w-full'>
                            <thead>
                                <tr className='border-b'>
                                    <th className="text-left py-3 px-4">Date</th>
                                    <th className="text-left py-3 px-4">Doctor</th>
                                    <th className="text-left py-3 px-4">Patient</th>
                                    <th className="text-left py-3 px-4">Consultation Fee</th>
                                    <th className="text-left py-3 px-4">Plateform Fees</th>
                                    <th className="text-left py-3 px-4">Total</th>
                                    <th className="text-left py-3 px-4">Payout Status</th>
                                    <th className="text-left py-3 px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment._id} className='border-b hover:bg-gray-50'>
                                        {/* date */}
                                        <td className='py-3 px-4'>
                                            <div className='flex items-center text-sm'>
                                                <Calendar className='h-4 w-4 text-gray-400' />
                                                {new Date(payment.date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        {/* doctor */}
                                        <td className='py-3 px-4'>
                                            <div>
                                                <div className=' font-medium'>
                                                    {payment.doctorName}
                                                </div>
                                                <div className='text-sm text-gray-500 flex items-center'>
                                                    <Mail className='h-3 w-3 mr-1' />
                                                    {payment.doctorEmail}
                                                </div>
                                            </div>
                                        </td>
                                        {/* patient */}
                                        <td className='py-3 px-4'>
                                            <div className='flex items-center'>
                                                <User className='h-3 w-3 mr-1' />
                                                {payment.patientName}
                                            </div>
                                        </td>
                                        {/* consultation fee */}
                                        <td className='py-3 px-4'>
                                            <div className=' flex items-center  text-blue-600'>
                                                {formetCurrency(payment.consultationFees)}
                                            </div>
                                        </td>
                                        {/* plateform fees */}
                                        <td className='py-3 px-4'>
                                            <div className=' flex items-center text-orange-600'>
                                                {formetCurrency(payment.platformFees)}
                                            </div>
                                        </td>
                                        {/* total */}
                                        <td className='py-3 px-4'>
                                            <div className=' flex items-center text-green-600'>
                                                {formetCurrency(payment.totalAmount)}
                                            </div>
                                        </td>
                                        {/* payout status */}
                                        <td className='py-3 px-4'>
                                            {payment.payoutStatus === 'Paid' ? (
                                                <Badge variant='default' className=' bg-green-100 text-green-800'>
                                                    <CheckCircle className='mr-1 h-4 w-4' />
                                                    Paid
                                                </Badge>
                                            ) : payment.payoutStatus === 'Pending' ? (
                                                <Badge variant='default' className=' bg-yellow-100 text-yellow-800'>
                                                    <Clock className='mr-1 h-4 w-4' />
                                                    Pending
                                                </Badge>
                                            ) : (
                                                <Badge variant='default' className=' bg-red-100 text-red-800'>
                                                    <AlertCircle className='mr-1 h-4 w-4' />
                                                    Unpaid
                                                </Badge>
                                            )}
                                        </td>
                                        {/* actions */}
                                        <td className='py-3 px-4'>
                                            {payment.payoutStatus === 'Pending' && (
                                                <Button size='sm' onClick={() => openPayoutModal(payment)} className='bg-blue-500 hover:bg-blue-700' >
                                                    <CreditCard className='mr-1 h-4 w-4' />
                                                    Action
                                                </Button>
                                            )}
                                            {payment.payoutStatus === 'Paid' && payment.payoutDate && (
                                                <div className='text-xs text-gray-500'>
                                                    Paid on {new Date(payment.payoutDate).toLocaleDateString()}
                                                </div>
                                            )}
                                            {payment.payoutStatus === 'Cancelled' && (
                                                <Badge variant='destructive' className='text-xs'>Cancelled</Badge>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {payments.length === 0 && (
                            <div className='text-center py-8'>
                                <CreditCard className='h-12 w-12 text-gray-400 mx-auto mb-4' />
                                <p className='text-gray-500'>No payments found</p>
                            </div>
                        )}

                    </div>
                </CardContent>
            </Card>
            {showPayoutModal && selectedPayment && (
                <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'
                    onClick={() => !processingPayment &&
                        (setShowPayoutModal(false), setSelectedPayment(null))}>
                    <div className='bg-white rounded-lg p-6 max-w-full mx-4 shadow-xl' onClick={(e) => e.stopPropagation()}>
                        <div className='flex items-center justify-between mb-4'>
                            <h3 className='text-lg font-semibold'>Process Payment</h3>
                            <button
                                onClick={() => { setShowPayoutModal(false), setSelectedPayment(null) }}
                            >
                                <X className='h-4 w-4' />
                            </button>
                        </div>
                        <div className='space-y-4 '>
                            <div className='border-b pb-4'>
                                <div className='space-y-2'>
                                    {/* doctor */}
                                    <div className='flex justify-between'>
                                        <p className='text-sm text-gray-600'>
                                            Doctor :
                                        </p>
                                        <p className='text-sm font-medium'>
                                            {selectedPayment.doctorName}
                                        </p>
                                    </div>
                                    {/* patient */}
                                    <div className='flex justify-between'>
                                        <p className='text-sm text-gray-600'>
                                            Patient :
                                        </p>
                                        <p className='text-sm font-medium'>
                                            {selectedPayment.patientName}
                                        </p>
                                    </div>
                                    {/* consultation fee */}
                                    <div className='flex justify-between'>
                                        <p className='text-sm text-gray-600'>
                                            Consultation Fee :
                                        </p>
                                        <p className='text-sm font-medium text-blue-600'>
                                            {formetCurrency(selectedPayment.consultationFees)}
                                        </p>
                                    </div>
                                    {/* platform fee */}
                                    <div className='flex justify-between'>
                                        <p className='text-sm text-gray-600'>
                                            Platform Fee :
                                        </p>
                                        <p className='text-sm font-medium text-orange-600'>
                                            {formetCurrency(selectedPayment.platformFees)}
                                        </p>
                                    </div>
                                    {/* total amount */}
                                    <div className='flex justify-between'>
                                        <p className='text-sm text-gray-600'>
                                            Total Amount :
                                        </p>
                                        <p className='text-sm font-medium text-green-600'>
                                            {formetCurrency(selectedPayment.totalAmount)}
                                        </p>
                                    </div>
                                </div>
                                <div className='mt-4 bg-blue-50 rounded-lg border border-blue-200 p-4'>
                                    <p className='text-sm font-medium text-blue-800 mb-2'>Payout Detail</p>
                                    <div className='space-y-1'>
                                        <p className='text-sm text-blue-700'>
                                            <span className='font-medium'>Doctor will receive : </span>
                                            {formetCurrency(selectedPayment.consultationFees)}
                                        </p>
                                        <p className='text-sm text-blue-700'>
                                            <span className='font-medium'>Plateform keeps : </span>
                                            {formetCurrency(selectedPayment.platformFees)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            {processingPayment ? (
                                <div className='flex flex-col items-center justify-center py-4'>
                                    <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3' />
                                    <p className='text-sm text-gray-600'>
                                        Processing payment.....
                                    </p>
                                    <p className='text-xs text-gray-500'>
                                        Making payout as paid
                                    </p>

                                </div>
                            ) : (
                                <div className='space-x-3'>
                                    <Button
                                        variant='destructive'
                                        className='flex-1 bg-green-600 hover:bg-green-700 text-white'
                                        onClick={() => handleProcessPayout(selectedPayment._id, "Paid")}
                                        disabled={processingPayment}>
                                        <CreditCard className='h-4 w-4 mr-2' />
                                        Process Payment
                                    </Button>
                                    <Button
                                        variant='destructive'
                                        className='flex-1'
                                        onClick={handleCancelPayout}
                                        disabled={processingPayment}>
                                        <AlertCircle className='h-4 w-4 mr-2' />
                                        Cancel Payout
                                    </Button>
                                </div>
                            )}
                            {!processingPayment && (
                                <Button
                                    variant='outline'
                                    className='w-full'
                                    onClick={() => {
                                        setShowPayoutModal(false),
                                            setSelectedPayment(null)
                                    }}>
                                    Close
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            )
            }
        </div >
    )
}

export default page