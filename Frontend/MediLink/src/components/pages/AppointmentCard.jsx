import { motion } from "framer-motion";
import { Calendar, MapPin, ChevronRight, Activity, CalendarPlus } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/Avatar";
import { Badge } from "../ui/badge";

export function AppointmentCard({ patient, appointments = [], onPageChange }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      whileHover={{ y: -4 }}
    >
      <Card className="p-6 shadow-md hover:shadow-xl transition-all duration-300 border-0 bg-white">

        {/* 🧭 Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-[#00BFA6]/10 to-[#2196F3]/10">
              <Calendar className="w-5 h-5 text-[#00BFA6]" />
            </div>
            <h3 className="text-gray-900 font-medium">My Appointments</h3>
          </div>

          <Badge className="bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white border-0">
            {appointments.length} Upcoming
          </Badge>
        </div>

        {/* Appointment List */}
        <div className="space-y-4">
          {Array.isArray(appointments) && appointments.length > 0 ? (
            appointments.map((appointment, index) => {
              const initials =
                appointment?.doctorId?.name
                  ?.split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("") || "DR";

              return (
                <motion.div
                  key={appointment._id || index}
                  className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 hover:from-[#00BFA6]/5 hover:to-[#2196F3]/5 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <div className="flex items-start gap-3">

                    {/* Avatar */}
                    <Avatar className="h-12 w-12 ring-2 ring-[#00BFA6]/20">
                      <AvatarImage
                        src={
                          appointment?.doctorId?.profileImage ||
                          "https://api.dicebear.com/7.x/avataaars/svg?seed=doctor"
                        }
                        alt={appointment?.doctorId?.name}
                      />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>

                    {/* Appointment Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <div>
                          <p className="text-gray-900 font-medium">
                            Dr. {appointment?.doctorId?.name || "Unknown"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {appointment?.doctorId?.specialization || "General Physician"}
                          </p>
                        </div>

                        {appointment.status && (
                          <Badge variant="outline" className="text-[#00BFA6] border-[#00BFA6]">
                            {appointment.status}
                          </Badge>
                        )}
                      </div>

                      {/* DATE + HOSPITAL (NO TIME ANYMORE) */}
                      <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>
                            {appointment?.hospitalId?.hospitalName || "Unknown Hospital"}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{appointment?.date || "N/A"}</span>
                        </div>
                      </div>

                      {/* Estimated wait (optional) */}
                      {appointment.estimatedWait && (
                        <motion.div
                          className="mt-2 flex items-center gap-2 text-sm"
                          animate={{ opacity: [0.7, 1, 0.7] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <div className="flex items-center gap-1 text-[#00BFA6]">
                            {/* <Activity className="w-3 h-3" /> */}
                            {/* <span>AI Estimate: ~{appointment.estimatedWait}</span> */}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            // No appointments
            <div className="flex flex-col items-center justify-center text-center py-10 text-gray-500">
              <CalendarPlus className="w-10 h-10 text-[#00BFA6] mb-3" />
              <p className="text-gray-600 font-medium">No appointments yet.</p>
              <p className="text-sm text-gray-500 mb-4">
                Book your first appointment to get started.
              </p>

              {onPageChange && (
                <Button
                  onClick={() => onPageChange("book-appointment")}
                  className="bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white hover:opacity-90 transition-all"
                >
                  Book Appointment
                </Button>
              )}
            </div>
          )}
        </div>

        {/* View All button */}
        {appointments.length > 0 && (
          <Button className="w-full mt-4 bg-gradient-to-r from-[#00BFA6] to-[#2196F3] hover:shadow-lg hover:scale-[1.02] transition-all text-white">
            View All Appointments
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </Card>
    </motion.div>
  );
}
