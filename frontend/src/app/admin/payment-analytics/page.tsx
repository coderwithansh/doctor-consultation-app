"use client";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IndianRupee, Wallet, CreditCard, Clock, XCircle, Download, FileText, Eye } from "lucide-react";
import { getWithAuth } from "@/service/httpService";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, } from "@/components/ui/dialog";
import DoctorPaymentInvoice from "@/components/doctor/DoctorPaymentInvoice";
import jsPDF from "jspdf";

interface Props {
    payment: any;
}

const Page = () => {
    const [analytics, setAnalytics] = useState<any>(null);
    const [totalDoctorPayout, setTotalDoctorPayout] = useState(0);
    const [pendingPayout, setPendingPayout] = useState(0);
    const [doctorReports, setDoctorReports] = useState<any[]>([]);
    const [loadingReports, setLoadingReports] = useState(false);
    const [openReportModal, setOpenReportModal] = useState(false);
    useEffect(() => {
        fetchAnalytics();
    }, []);
    const fetchAnalytics = async () => {
        try {
            const response = await getWithAuth("/admin/payment-analytics");
            setAnalytics(response.data);
        } catch (error) {
            console.log(error);
        }
    };
    const fetchDoctorReports = async () => {
        try {
            setLoadingReports(true);
            const response = await getWithAuth("/admin/doctor-payout-report");
            setDoctorReports(response.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoadingReports(false);
        }
    };
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }
        ).format(amount);
    };

    const downloadReport = () => {
        const csvContent = `Title,Amount
                            Total Revenue,${analytics?.totalRevenue || 0}
                            Doctor Paid,${analytics?.totalDoctorPaid || 0}
                            Platform Earnings,${analytics?.totalPlatformFees || 0}
                            Pending Payout,${analytics?.pendingPayout || 0}
                            Cancelled Payout,${analytics?.cancelledPayout || 0}
                            `;

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;", });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "payment-analytics-report.csv";
        link.click();
    };
    return (
        <div className="p-6">
            <div className="p-1 flex justify-between" >
                <h1 className="text-2xl font-bold mb-6">
                    Payment Analytics
                </h1>
                <div className="flex justify-between mb-6">

                    <Button
                        className="bg-blue-600 hover:bg-blue-700 mr-4"
                        onClick={() => {
                            setOpenReportModal(true);
                            fetchDoctorReports();
                        }}
                    >
                        <FileText className="h-4 w-4 mr-2" />
                        Doctor Payment Report
                    </Button>

                    <Button
                        onClick={downloadReport}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Download Report
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Revenue */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>
                            Total Revenue
                        </CardTitle>
                        <IndianRupee className="h-5 w-5" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(analytics?.totalRevenue || 0)}
                        </p>
                    </CardContent>
                </Card>
                {/* Doctor Paid */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>
                            Doctor Paid
                        </CardTitle>
                        <Wallet className="h-5 w-5" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-blue-600">
                            {formatCurrency(analytics?.totalDoctorPaid || 0)}
                        </p>
                    </CardContent>
                </Card>
                {/* Platform Earnings */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>
                            Platform Earnings
                        </CardTitle>
                        <CreditCard className="h-5 w-5" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-orange-600">
                            {formatCurrency(analytics?.totalPlatformFees || 0)}
                        </p>
                    </CardContent>
                </Card>
                {/* Pending */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>
                            Pending Payout
                        </CardTitle>
                        <Clock className="h-5 w-5" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-yellow-600">
                            {formatCurrency(analytics?.pendingPayout || 0)}
                        </p>
                    </CardContent>
                </Card>
                {/* Cancelled */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>
                            Cancelled Payout
                        </CardTitle>
                        <XCircle className="h-5 w-5" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-red-600">
                            {formatCurrency(analytics?.cancelledPayout || 0)}
                        </p>
                    </CardContent>
                </Card>
            </div>
            {/* {analytics && <BarChart data={analytics} />} */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>
                        Revenue Analytics Chart
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[400px]">
                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >
                            <BarChart
                                data={[
                                    {
                                        name: "Revenue",
                                        amount: analytics?.totalRevenue || 0,
                                    },
                                    {
                                        name: "Doctor Paid",
                                        amount: analytics?.totalDoctorPaid || 0,
                                    },
                                    {
                                        name: "Platform",
                                        amount: analytics?.totalPlatformFees || 0,
                                    },
                                    {
                                        name: "Pending",
                                        amount: analytics?.pendingPayout || 0,
                                    },
                                ]}
                            >
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="amount" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* model */}
            {
                openReportModal && (
                    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                        <div className="bg-white w-full max-w-7xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden">

                            {/* Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b">

                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        Doctor Payment Reports
                                    </h2>

                                    <p className="text-sm text-gray-500 mt-1">
                                        All doctor payout history and receipts
                                    </p>
                                </div>

                                <button
                                    onClick={() => setOpenReportModal(false)}
                                    className="text-gray-500 hover:text-red-500 text-2xl font-bold"
                                >
                                    ×
                                </button>

                            </div>

                            {/* Body */}
                            <div className="p-6 overflow-y-auto h-[calc(90vh-80px)]">

                                {loadingReports ? (

                                    <div className="flex items-center justify-center h-full">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
                                    </div>

                                ) : (

                                    <div className="overflow-x-auto rounded-xl border">

                                        <table className="w-full">

                                            <thead className="bg-gray-100 sticky top-0">

                                                <tr>
                                                    <th className="text-left p-4">Doctor</th>
                                                    <th className="text-left p-4">Email</th>
                                                    <th className="text-left p-4">Doctor Amount</th>
                                                    <th className="text-left p-4">Platform Fee</th>
                                                    <th className="text-left p-4">Payment Date</th>
                                                    <th className="text-left p-4">Status</th>
                                                    <th className="text-left p-4">Receipt</th>
                                                </tr>

                                            </thead>

                                            <tbody>

                                                {doctorReports.map((report) => (

                                                    <tr
                                                        key={report._id}
                                                        className="border-t hover:bg-gray-50 transition"
                                                    >

                                                        <td className="p-4 font-semibold">
                                                            {report.doctorName}
                                                        </td>

                                                        <td className="p-4 text-gray-600">
                                                            {report.doctorEmail}
                                                        </td>

                                                        <td className="p-4 text-green-600 font-bold">
                                                            {formatCurrency(report.consultationFees)}
                                                        </td>

                                                        <td className="p-4 text-orange-600 font-semibold">
                                                            {formatCurrency(report.platformFees)}
                                                        </td>

                                                        <td className="p-4">
                                                            {
                                                                report.payoutDate
                                                                    ? new Date(report.payoutDate).toLocaleDateString()
                                                                    : "N/A"
                                                            }
                                                        </td>

                                                        <td className="p-4">

                                                            {report.payoutStatus === "Paid" ? (
                                                                <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                                                                    Paid
                                                                </span>
                                                            ) : report.payoutStatus === "Pending" ? (
                                                                <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-medium">
                                                                    Pending
                                                                </span>
                                                            ) : (
                                                                <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
                                                                    Cancelled
                                                                </span>
                                                            )}

                                                        </td>

                                                        <td className="p-4">
                                                            <DoctorPaymentInvoice payment={report} />
                                                        </td>

                                                    </tr>

                                                ))}

                                            </tbody>

                                        </table>

                                        {doctorReports.length === 0 && (
                                            <div className="text-center py-16 text-gray-500">
                                                No payout reports found
                                            </div>
                                        )}

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>
                )
            }

        </div>

    );
};

export default Page;