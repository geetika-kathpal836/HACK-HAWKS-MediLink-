import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { X, Phone, Clock, MapPin } from "lucide-react";

export const ConsultationModal = ({ patient, open, onClose }) => {
  if (!patient) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Patient Details</DialogTitle>
          <DialogDescription>
            Review patient information before consultation
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Patient Info Card */}
          <Card className="p-4 bg-gradient-to-r from-blue-50 to-blue-100">
            <div className="space-y-2">
              <h3 className="font-bold text-lg">{patient.patientName}</h3>
              <p className="text-sm text-muted-foreground">
                Token: <span className="font-mono font-bold">{patient.tokenNumber}</span>
              </p>
            </div>
          </Card>

          {/* Contact Information */}
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Contact Information</h4>
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-green-600" />
              <span>{patient.patientPhone}</span>
            </div>
          </div>

          {/* Appointment Details */}
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Appointment Details</h4>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-orange-500" />
              <span>{patient.appointmentTime}</span>
            </div>
            <div className="text-sm">
              <strong>Reason:</strong> {patient.reason}
            </div>
          </div>

          {/* Status */}
          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm">
              <strong>Status:</strong>{" "}
              <span
                className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                  patient.status === "Called"
                    ? "bg-green-100 text-green-800"
                    : patient.status === "Waiting"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {patient.status}
              </span>
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="default"
              className="flex-1"
              onClick={() => {
                // In production, call the patient here
                alert(`Calling ${patient.patientName}...`);
              }}
            >
              <Phone className="h-4 w-4 mr-2" />
              Call Now
            </Button>
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConsultationModal;
