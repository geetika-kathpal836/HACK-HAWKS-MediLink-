import { Users, UserCheck, AlertCircle, Clock, DollarSign, TrendingUp, ArrowUpRight, Activity } from "lucide-react";
import { KPICard } from "./KPICard";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from "recharts";

const lineData = [
  { day: "Mon", patients: 45, appointments: 52, completed: 40 },
  { day: "Tue", patients: 52, appointments: 58, completed: 48 },
  { day: "Wed", patients: 48, appointments: 55, completed: 45 },
  { day: "Thu", patients: 61, appointments: 68, completed: 58 },
  { day: "Fri", patients: 55, appointments: 62, completed: 52 },
  { day: "Sat", patients: 38, appointments: 42, completed: 35 },
  { day: "Sun", patients: 42, appointments: 48, completed: 38 },
];

const pieData = [
  { name: "Cardiology", value: 30, color: "#FF6B6B" },
  { name: "Neurology", value: 25, color: "#4ECDC4" },
  { name: "Orthopedics", value: 20, color: "#FFE66D" },
  { name: "Pediatrics", value: 15, color: "#95E1D3" },
  { name: "Others", value: 10, color: "#C7CEEA" },
];

const departmentData = [
  { name: "Cardiology", patients: 45, revenue: 85000, color: "#FF6B6B" },
  { name: "Neurology", patients: 38, revenue: 72000, color: "#4ECDC4" },
  { name: "Orthopedics", patients: 52, revenue: 65000, color: "#FFE66D" },
  { name: "Pediatrics", patients: 28, revenue: 42000, color: "#95E1D3" },
  { name: "Cardio Surgery", patients: 18, revenue: 95000, color: "#C7CEEA" },
];

const Dashboard = ({ hospital }) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-500 text-white border border-primary/20 p-8 shadow-lg">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Welcome back, {hospital?.hospitalName || "Hospital"} 👋
              </h1>
              <p className="text-white/80 text-lg">
                Here's what's happening with your hospital today.
              </p>
            </div>
            <Activity className="h-12 w-12 text-white/40 hidden md:block animate-pulse" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Multi-Line Chart */}
        <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Patient Activity</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">Last 7 days performance</p>
              </div>
              <ArrowUpRight className="h-5 w-5 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineData}>
                <defs>
                  <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAppointments" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#fff"
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="patients"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  dot={{ fill: "#3B82F6", r: 5 }}
                  activeDot={{ r: 7 }}
                  name="New Patients"
                />
                <Line
                  type="monotone"
                  dataKey="appointments"
                  stroke="#EC4899"
                  strokeWidth={3}
                  dot={{ fill: "#EC4899", r: 5 }}
                  activeDot={{ r: 7 }}
                  name="Appointments"
                />
                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ fill: "#10B981", r: 5 }}
                  activeDot={{ r: 7 }}
                  name="Completed"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Colorful Pie Chart */}
        <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Department Distribution</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">Patient load by department</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value} patients`, "Count"]}
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#fff"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Department Revenue Chart */}
      <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">Department Performance</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Revenue and patient count by department</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={departmentData}>
              <defs>
                {departmentData.map((dept, idx) => (
                  <linearGradient key={`gradient-${idx}`} id={`color-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={dept.color} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={dept.color} stopOpacity={0.3}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "#1f2937",
                  border: "1px solid #374151",
                  borderRadius: "8px",
                  color: "#fff"
                }}
              />
              <Legend />
              <Bar 
                dataKey="patients" 
                fill="#8884d8" 
                radius={[8, 8, 0, 0]}
                name="Patients"
              />
              <Bar 
                dataKey="revenue" 
                fill="#82ca9d" 
                radius={[8, 8, 0, 0]}
                name="Revenue (₹)"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Queue Management Card */}
        <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-slate-900 dark:to-slate-800">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Manage Queue</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    View and manage patient queues
                  </p>
                </div>
                <Clock className="h-8 w-8 text-blue-500/30" />
              </div>
              <Button
                onClick={() => navigate("/hospital")}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-lg transition-all duration-300 text-white font-semibold"
              >
                Go to Queue Management →
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Alerts Card */}
        <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 bg-gradient-to-r from-red-50 to-orange-50 dark:from-slate-900 dark:to-slate-800">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Emergency Alerts</h3>
                  <p className="text-muted-foreground text-sm mt-1">
                    3 active alerts
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-red-500/30 animate-pulse" />
              </div>
              <Button
                onClick={() => navigate("/hospital")}
                variant="outline"
                className="w-full border-red-500/30 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all duration-300 font-semibold"
              >
                View All Alerts →
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer Stats */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/5" />
        <CardContent className="p-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <p className="text-3xl font-bold text-blue-400">1,240</p>
              <p className="text-sm text-white/70 mt-2">Appointments</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <p className="text-3xl font-bold text-green-400">98%</p>
              <p className="text-sm text-white/70 mt-2">Satisfaction Rate</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <p className="text-3xl font-bold text-purple-400">32</p>
              <p className="text-sm text-white/70 mt-2">Doctors On Duty</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
              <p className="text-3xl font-bold text-cyan-400">24/7</p>
              <p className="text-sm text-white/70 mt-2">Support Available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;