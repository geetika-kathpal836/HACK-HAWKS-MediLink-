import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Phone, Clock, User } from "lucide-react";

export const PatientQueue = ({ onViewDetails }) => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data - in production, fetch from /api/appointments/doctor/:doctorId/all
    const mockQueue = [
      {
        id: 1,
        patientName: "John Doe",
        patientPhone: "+1-234-567-8900",
        tokenNumber: "DOC001",
        appointmentTime: "10:30 AM",
        status: "Generated",
        reason: "Chest pain",
      },
      {
        id: 2,
        patientName: "Jane Smith",
        patientPhone: "+1-234-567-8901",
        tokenNumber: "DOC002",
        appointmentTime: "10:45 AM",
        status: "Waiting",
        reason: "Checkup",
      },
      {
        id: 3,
        patientName: "Bob Johnson",
        patientPhone: "+1-234-567-8902",
        tokenNumber: "DOC003",
        appointmentTime: "11:00 AM",
        status: "Called",
        reason: "Follow-up",
      },
    ];

    setQueue(mockQueue);
    setLoading(false);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case "Generated":
        return "bg-blue-100 text-blue-800";
      case "Waiting":
        return "bg-yellow-100 text-yellow-800";
      case "Called":
        return "bg-green-100 text-green-800";
      case "Completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleCallPatient = (patient) => {
    // Update status to "Called"
    setQueue(
      queue.map((p) =>
        p.id === patient.id ? { ...p, status: "Called" } : p
      )
    );
  };

  const handleCompleted = (patient) => {
    // Update status to "Completed"
    setQueue(
      queue.map((p) =>
        p.id === patient.id ? { ...p, status: "Completed" } : p
      )
    );
  };

  if (loading) {
    return <div className="text-center py-8">Loading queue...</div>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold mb-2">Patient Queue</h2>
        <p className="text-muted-foreground">
          Total patients: {queue.length}
        </p>
      </div>

      <div className="grid gap-4">
        {queue.map((patient) => (
          <Card key={patient.id} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
              {/* Left: Patient Info */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold text-lg">
                    {patient.patientName}
                  </h3>
                  <Badge className={getStatusColor(patient.status)}>
                    {patient.status}
                  </Badge>
                </div>

                <p className="text-sm text-muted-foreground">
                  Token: <span className="font-mono font-bold">{patient.tokenNumber}</span>
                </p>

                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-orange-500" />
                  <span>{patient.appointmentTime}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-green-600" />
                  <span>{patient.patientPhone}</span>
                </div>

                <p className="text-sm text-muted-foreground">
                  <strong>Reason:</strong> {patient.reason}
                </p>
              </div>

              {/* Right: Actions */}
              <div className="flex flex-col gap-2">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => handleCallPatient(patient)}
                  disabled={patient.status === "Called"}
                  className="whitespace-nowrap"
                >
                  Call Patient
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewDetails(patient)}
                  className="whitespace-nowrap"
                >
                  View Details
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCompleted(patient)}
                  disabled={patient.status === "Completed"}
                  className="whitespace-nowrap"
                >
                  Mark Complete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {queue.length === 0 && (
        <Card className="p-8 text-center text-muted-foreground">
          <p>No patients in queue</p>
        </Card>
      )}
    </div>
  );
};

export default PatientQueue;
