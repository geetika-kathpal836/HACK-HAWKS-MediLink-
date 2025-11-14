import { motion } from "framer-motion";
import { CreditCard, CheckCircle, Clock, ChevronRight, Wallet } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";

// Helper functions for money formatting
const toNumber = (amt) => Number((amt || "").replace(/[₹,\s]/g, "") || 0);
const formatINR = (n) => n.toLocaleString("en-IN");

export function PaymentsCard({ patient }) {
  const payments = patient?.payments || [];

  // Categorize payments
  const paidPayments = payments.filter((p) => p.method === "Online");
  const pendingPayments = payments.filter((p) => p.method === "Cash");

  const totalPaid = paidPayments.reduce((sum, p) => sum + toNumber(p.amount), 0);
  const totalPending = pendingPayments.reduce(
    (sum, p) => sum + toNumber(p.amount),
    0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      whileHover={{ y: -4 }}
    >
      <Card className="p-6 shadow-md hover:shadow-xl transition-all duration-300 border-0 bg-white">
        {/* 🧾 Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-100 to-emerald-100">
              <CreditCard className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-gray-900 font-medium">Payments & Bills</h3>
          </div>
        </div>

        {/* 💰 Summary */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Total Paid */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50">
            <p className="text-sm text-gray-600 mb-1">Total Paid</p>
            <p className="text-gray-900 font-semibold">
              ₹{formatINR(totalPaid)}
            </p>
            <Badge className="mt-2 bg-green-100 text-green-700 border-0 text-xs">
              <CheckCircle className="w-3 h-3 mr-1" />
              Cleared
            </Badge>
          </div>

          {/* Pending */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50">
            <p className="text-sm text-gray-600 mb-1">Pending</p>
            <p className="text-gray-900 font-semibold">
              ₹{formatINR(totalPending)}
            </p>
            <Badge className="mt-2 bg-orange-100 text-orange-700 border-0 text-xs">
              <Clock className="w-3 h-3 mr-1" />
              Due
            </Badge>
          </div>
        </div>

        {/* 💳 Recent Transactions */}
        <div className="space-y-3">
          <p className="text-sm text-gray-600 font-medium">
            Recent Transactions
          </p>

          {payments.length > 0 ? (
            payments
              .slice(0, 3)
              .map((payment, index) => (
                <motion.div
                  key={payment._id || index}
                  className="p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                >
                  <div className="flex items-center justify-between">
                    {/* Left section */}
                    <div>
                      <p className="text-sm text-gray-900 font-medium">
                        {payment.description || "Hospital Bill"}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-gray-500">
                          {payment.date || "N/A"}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {payment.method || "N/A"}
                        </Badge>
                      </div>
                    </div>

                    {/* Right section */}
                    <div className="text-right">
                      <p className="text-gray-900">{payment.amount || "₹0"}</p>
                      {payment.method === "Online" ? (
                        <CheckCircle className="w-4 h-4 text-green-600 ml-auto mt-1" />
                      ) : (
                        <Clock className="w-4 h-4 text-orange-600 ml-auto mt-1" />
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
          ) : (
            // No payments yet
            <div className="flex flex-col items-center justify-center py-10 text-gray-500">
              <Wallet className="w-10 h-10 text-[#00BFA6] mb-2" />
              <p className="text-gray-700 font-medium">
                No payments recorded yet.
              </p>
              <p className="text-sm text-gray-500">
                Payments will appear here once billed.
              </p>
            </div>
          )}
        </div>

        {/* 🧾 View All Button (only if payments exist) */}
        {payments.length > 0 && (
          <Button
            variant="outline"
            className="w-full mt-4 hover:bg-gradient-to-r hover:from-[#00BFA6] hover:to-[#2196F3] hover:text-white hover:border-transparent transition-all"
          >
            View Full History
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </Card>
    </motion.div>
  );
}
