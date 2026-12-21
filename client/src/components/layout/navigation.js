import {
  Activity,
  Bell,
  CalendarClock,
  CalendarPlus,
  CircleHelp,
  FileText,
  FolderHeart,
  History,
  LayoutDashboard,
  Settings,
  UserRound
} from "lucide-react";

export const NAV_SECTIONS = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        keywords: ["home", "overview", "stats", "summary"]
      }
    ]
  },
  {
    title: "MY HEALTH",
    items: [
      {
        label: "My Health Profile",
        path: "/profile",
        icon: UserRound,
        keywords: ["account", "patient id", "phone", "email", "profile"]
      },
      {
        label: "Health Records",
        path: "/health-records",
        icon: FolderHeart,
        keywords: ["blood group", "allergies", "medications", "conditions"]
      },
      {
        label: "Medical Reports",
        path: "/medical-reports",
        icon: FileText,
        keywords: ["upload", "download", "pdf", "lab", "documents"]
      },
      {
        label: "Health Tracking",
        path: "/health-tracking",
        icon: Activity,
        keywords: ["vitals", "charts", "weight", "blood pressure", "sugar", "heart rate"]
      }
    ]
  },
  {
    title: "APPOINTMENTS",
    items: [
      {
        label: "Book Appointment",
        path: "/book-appointment",
        icon: CalendarPlus,
        keywords: [
          "schedule",
          "hospital",
          "department",
          "doctor",
          "slot",
          "symptoms",
          "voice",
          "hindi",
          "odia"
        ]
      },
      {
        label: "Upcoming Appointments",
        path: "/upcoming-appointments",
        icon: CalendarClock,
        keywords: ["visits", "scheduled", "pending", "confirmed", "reschedule", "cancel"]
      },
      {
        label: "Appointment History",
        path: "/appointment-history",
        icon: History,
        keywords: ["past", "completed", "cancelled", "records"]
      }
    ]
  },
  {
    title: "MORE",
    items: [
      {
        label: "Notifications",
        path: "/notifications",
        icon: Bell,
        keywords: ["alerts", "unread", "updates"]
      },
      {
        label: "Settings",
        path: "/settings",
        icon: Settings,
        keywords: ["preferences", "password", "privacy", "security"]
      },
      {
        label: "Help & Support",
        path: "/help-support",
        icon: CircleHelp,
        keywords: ["faq", "help", "contact", "ticket", "support"]
      }
    ]
  }
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);
