//siteVisitController.js

const serialize = require("../utils/bigIntSerializer");
const prisma = require("../lib/prisma");

// Create Site Visit
exports.createSiteVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.create({

      data: {

        visitDate: new Date(req.body.visitDate),

        visitTime: req.body.visitTime,

        status: req.body.status || "Scheduled",

        remarks: req.body.remarks,

        leadId: Number(req.body.leadId),

        projectId: Number(req.body.projectId)

      },

       include: {

        lead: true,

        project: true

       }

    });

    res.status(201).json(
      serialize(visit)
    );

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }

};

// Get All Site Visits
exports.getSiteVisits = async (req, res) => {

  try {

    const visits = await prisma.siteVisit.findMany({

      include: {

        lead: true,

        project: true

      },

      orderBy: {
        visitDate: "asc"
      }

    });

    res.json(
      serialize(visits)
    );

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }

};

// Get Single Visit
exports.getSiteVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.findUnique({

      where: {
        id: Number(req.params.id)
      },

      include: {

        lead: true,

        project: true

      }

    });

    if (!visit) {

      return res.status(404).json({
        message: "Site Visit not found"
      });

    }

    res.json(
        serialize(visit)
    );

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// Update Site Visit
exports.updateSiteVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.update({

      where: {
        id: Number(req.params.id)
      },

      data: {

        visitDate: new Date(req.body.visitDate),

        visitTime: req.body.visitTime,

        status: req.body.status,

        remarks: req.body.remarks

      }

    });

    res.json(
      serialize(visit)
    );

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }

};

// Delete Site Visit
exports.deleteSiteVisit = async (req, res) => {

  try {

    await prisma.siteVisit.delete({

      where: {
        id: Number(req.params.id)
      }

    });

    res.json({
      success: true,
      message: "Site Visit Deleted"
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }

};

// Mark Visit Completed
exports.completeVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.update({

      where: {
        id: Number(req.params.id)
      },

      data: {
        status: "Completed"
      }

    });

    res.json(
      serialize(visit)
    );

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// Cancel Visit
exports.cancelVisit = async (req, res) => {

  try {

    const visit = await prisma.siteVisit.update({

      where: {
        id: Number(req.params.id)
      },

      data: {
        status: "Cancelled"
      }

    });

    res.json(
      serialize(visit)
    );

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

//projectcontroller.js

const prisma = require("../lib/prisma");
const slugify = require("slugify");
const serialize =
require("../utils/bigIntSerializer");

exports.createProject = async (req, res) => {

  try {

    console.log("REQ BODY:", req.body);

    // ✅ Validation starts here

    if (!req.body.title) {
      return res.status(400).json({
        message: "Project Title is required"
      });
    }

    if (!req.body.priceStarting) {
      return res.status(400).json({
        message: "Starting Price is required"
      });
    }

    if (!req.body.possessionDate) {
      return res.status(400).json({
        message: "Possession Date is required"
      });
    }

    // ✅ Validation ends here

    const slug =
  slugify(req.body.title, {
    lower: true,
    strict: true
  }) +
  "-" +
  Date.now();

    const project = await prisma.project.create({
  data: {
  title: req.body.title,
  slug: slug,

  location: req.body.location,
  city: req.body.city,
  address:req.body.address,

  projectType: req.body.projectType,
  status: req.body.status,

  priceStarting: BigInt(req.body.priceStarting),
  projectStatus:req.body.projectStatus,

  launchDate:req.body.launchDate
   ? new Date(req.body.launchDate)
   : null,

  description: req.body.description,

  possessionDate: new Date(
    req.body.possessionDate
  ),

  reraNumber: req.body.reraNumber,

  googleMapUrl: req.body.googleMapUrl,

  featuredImage: req.body.featuredImage
}
});

res.status(201).json(
  serialize(project)
);

  } catch (error) {
  console.error("PROJECT ERROR:", error);

  res.status(500).json({
    message: error.message,
    error: error
  });
}

};

exports.getProjects = async (req, res) => {

  try {

    const projects = await prisma.project.findMany({
      include: {
        gallery: true
      }
    });

    res.json(
  serialize(projects)
);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message
    });

  }

};

exports.getProjectBySlug =
async (req, res) => {

  try {

    const project =
      await prisma.project.findUnique({

        where: {
          slug: req.params.slug
        },

        include: {
          gallery: true,
          amenities: true
        }

      });

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    res.json(
      serialize(project)
    );

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.getProjectById = async (req, res) => {

  try {

    const project =
      await prisma.project.findUnique({

        where: {
          id: Number(req.params.id)
        },

        include: {
          gallery: true,
          amenities: true
        }

      });

    if (!project) {

      return res.status(404).json({
        message: "Project not found"
      });

    }

    res.json(
      serialize(project)
    );

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

exports.updateProject = async (req, res) => {

  try {

    const { id } = req.params;

    const updateData = {};

    if (req.body.title)
      updateData.title = req.body.title;

    if (req.body.location)
      updateData.location = req.body.location;

    if (req.body.city)
      updateData.city = req.body.city;

    if (req.body.address)
    updateData.address = req.body.address;

    if (req.body.projectStatus)
    updateData.projectStatus = req.body.projectStatus;

    if (req.body.launchDate)
    updateData.launchDate = new Date(req.body.launchDate);

    if (req.body.projectType)
      updateData.projectType = req.body.projectType;

    if (req.body.status)
      updateData.status = req.body.status;

    if (req.body.priceStarting)
      updateData.priceStarting =
        BigInt(req.body.priceStarting);

    if (req.body.description)
      updateData.description =
        req.body.description;

    if (req.body.possessionDate)
      updateData.possessionDate =
        new Date(req.body.possessionDate);

    if (req.body.reraNumber)
      updateData.reraNumber =
        req.body.reraNumber;

    if (req.body.googleMapUrl)
      updateData.googleMapUrl =
        req.body.googleMapUrl;

    if (req.body.featuredImage)
      updateData.featuredImage =
        req.body.featuredImage;

    const project =
      await prisma.project.update({

        where: {
          id: Number(id)
        },

        data: updateData

      });

    res.json(
      serialize(project)
    );

  } catch (error) {

    console.error("UPDATE ERROR:", error);

    res.status(500).json({
      message: error.message
    });

  }

};

exports.deleteProject = async (req, res) => {

  try {

    const { id } = req.params;

    await prisma.$transaction([

  prisma.gallery.deleteMany({
    where: {
      projectId: Number(id)
    }
  }),

  prisma.amenity.deleteMany({
    where: {
      projectId: Number(id)
    }
  }),

  prisma.project.delete({
    where: {
      id: Number(id)
    }
  })

]);

    res.json({
      success: true,
      message: "Project deleted successfully"
    });

  } catch (error) {

    console.error("DELETE ERROR:", error);

    res.status(500).json({
      message: error.message
    });

  }

};

//lead TaskController.json

const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

// Create Lead
exports.createLead = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      budget,
      configuration,
      source,
      status,
      assignedTo,
      followUpDate,
      notes,
      projectId,
    } = req.body;

    if (!name || !phone || !projectId) {
      return res.status(400).json({
        message: "Name, Phone and Project are required",
      });
    }

    const lead = await prisma.lead.create({
      data: {
        name,
        phone,
        email,
        budget,
        configuration,
        source,
        status,
        assignedTo,
        followUpDate: followUpDate
          ? new Date(followUpDate)
          : null,
        notes,
        projectId: Number(projectId),
      },
    });

    res.status(201).json(
      serialize(lead)
    );

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Get All Leads
exports.getLeads = async (req, res) => {
  try {

    const leads = await prisma.lead.findMany({
      include: {
        project: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(
      serialize(leads)
    );

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });

  }
};

// Get Single Lead
exports.getLead = async (req, res) => {

  try {

    const lead = await prisma.lead.findUnique({
      where: {
        id: Number(req.params.id),
      },
      include: {
        project: true,
      },
    });

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    res.json(
      serialize(lead)
    );

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

// Update Lead
exports.updateLead = async (req, res) => {

  try {

    const lead = await prisma.lead.update({

      where: {
        id: Number(req.params.id),
      },

      data: {
        ...req.body,

        projectId: req.body.projectId
          ? Number(req.body.projectId)
          : undefined,

        followUpDate: req.body.followUpDate
          ? new Date(req.body.followUpDate)
          : undefined,
      },

    });

    res.json(
      serialize(lead)
    );

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });

  }

};

// Delete Lead
exports.deleteLead = async (req, res) => {

  try {

    await prisma.lead.delete({
      where: {
        id: Number(req.params.id),
      },
    });

    res.json({
      success: true,
      message: "Lead deleted successfully",
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });

  }

};


//frontend/app/admin/sitvist/page

"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import API from "@/lib/api";
import Link from "next/link";

export default function SiteVisits() {

  const [visits, setVisits] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadVisits();
  }, []);

  const loadVisits = async () => {
    try {
      const res = await API.get("/site-visits");
      setVisits(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = visits.filter((v: any) =>
    v.lead?.name?.toLowerCase().includes(search.toLowerCase()) ||
    v.project?.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (

<div className="flex">

<Sidebar/>

<main className="flex-1 bg-zinc-950 p-10">

<div className="flex justify-between items-center mb-8">

<h1 className="text-4xl text-white font-bold">
Site Visits
</h1>

<Link
href="/admin/site-visits/new"
className="bg-yellow-500 text-black px-6 py-3 rounded-xl font-semibold"
>
+ Schedule Visit
</Link>

</div>

<input
type="text"
placeholder="Search customer or project..."
value={search}
onChange={(e)=>setSearch(e.target.value)}
className="w-full mb-6 p-3 rounded bg-zinc-900 text-white"
/>

<div className="grid grid-cols-4 gap-5 mb-8">

  <div className="bg-zinc-900 rounded-xl p-5">
    <p className="text-zinc-400">Total Visits</p>
    <h2 className="text-3xl font-bold text-white">
      {visits.length}
    </h2>
  </div>

  <div className="bg-blue-900 rounded-xl p-5">
    <p className="text-zinc-200">Scheduled</p>
    <h2 className="text-3xl font-bold">
      {visits.filter(v => v.status === "Scheduled").length}
    </h2>
  </div>

  <div className="bg-green-900 rounded-xl p-5">
    <p className="text-zinc-200">Completed</p>
    <h2 className="text-3xl font-bold">
      {visits.filter(v => v.status === "Completed").length}
    </h2>
  </div>

  <div className="bg-red-900 rounded-xl p-5">
    <p className="text-zinc-200">Cancelled</p>
    <h2 className="text-3xl font-bold">
      {visits.filter(v => v.status === "Cancelled").length}
    </h2>
  </div>

</div>

<div className="overflow-x-auto rounded-xl">

<table className="w-full text-white">

<thead className="bg-zinc-800">

<tr>

<th className="p-3">Customer</th>
<th className="p-3">Project</th>
<th className="p-3">Visit Date</th>
<th className="p-3">Time</th>
<th className="p-3">Status</th>
<th className="p-3">Actions</th>

</tr>

</thead>

<tbody>

{filtered.length === 0 ? (

<tr>

<td
colSpan={6}
className="text-center py-10 text-zinc-400"
>

No Site Visits Found

</td>

</tr>

) : (

filtered.map((visit:any)=>(


<tr
key={visit.id}
className="border-b border-zinc-800 hover:bg-zinc-900 transition"
>

<td className="p-3">
{visit.lead?.name}
</td>

<td className="p-3">
{visit.project?.title}
</td>

<td className="p-3">
{new Date(visit.visitDate).toLocaleDateString()}
</td>

<td className="p-3">
{visit.visitTime}
</td>

<td className="p-3">

<span
className={`px-3 py-1 rounded-full text-white

${
visit.status==="Completed"
?"bg-green-600"

:visit.status==="Cancelled"

?"bg-red-600"

:"bg-blue-600"

}`}

>

{visit.status}

</span>

</td>

<td className="p-3 flex gap-3">

  <Link
    href={`/admin/site-visits/edit/${visit.id}`}
    className="text-yellow-400 hover:underline"
  >
    Edit
  </Link>

  <button
    onClick={async () => {

      await API.put(`/site-visits/${visit.id}/complete`);

      loadVisits();

    }}
    className="text-green-500 hover:underline"
  >
    Complete
  </button>

  <button
    onClick={async () => {

      await API.put(`/site-visits/${visit.id}/cancel`);

      loadVisits();

    }}
    className="text-orange-500 hover:underline"
  >
    Cancel
  </button>

  <button
    onClick={async () => {

      if (confirm("Delete Site Visit?")) {

        await API.delete(`/site-visits/${visit.id}`);

        loadVisits();

      }

    }}
    className="text-red-500 hover:underline"
  >
    Delete
  </button>

</td>

</tr>

))
)}

</tbody>

</table>

</div>

</main>

</div>

);

}


dashboardController
const prisma = require("../lib/prisma");
const serialize = require("../utils/bigIntSerializer");

exports.getDashboard = async (req, res) => {
  try {

    // Basic Counts
    const [
      totalProjects,
      totalLeads,
      totalVisits,
      totalBookings
    ] = await Promise.all([
      prisma.project.count(),
      prisma.lead.count(),
      prisma.siteVisit.count(),
      prisma.booking.count()
    ]);

    // Total Revenue
    const paymentSum = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
    });

    const totalRevenue = Number(paymentSum._sum.amount || 0);

    // Total Agreement Value
    const agreementSum = await prisma.booking.aggregate({
      _sum: {
        agreementValue: true,
      },
    });

    const totalAgreement = Number(
      agreementSum._sum.agreementValue || 0
    );

    // Outstanding Balance
    const outstandingBalance =
      totalAgreement - totalRevenue;

    // Total Payments
    const totalPayments = await prisma.payment.count();

    // Recent Bookings
    const recentBookings = await prisma.booking.findMany({
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        lead: true,
        project: true,
      },
    });

    // Recent Payments
    const recentPayments = await prisma.payment.findMany({
      take: 5,
      orderBy: {
        paymentDate: "desc",
      },
      include: {
        booking: {
          include: {
            lead: true,
          },
        },
      },
    });

    // Monthly Revenue
    const payments = await prisma.payment.findMany({
      select: {
        amount: true,
        paymentDate: true,
      },
    });

    const monthlyRevenue = {};

    payments.forEach((payment) => {
      const month = new Date(payment.paymentDate)
        .toLocaleString("default", {
          month: "short",
        });

      monthlyRevenue[month] =
        (monthlyRevenue[month] || 0) +
        Number(payment.amount);
    });

    // Monthly Bookings
    const bookings = await prisma.booking.findMany({
      select: {
        bookingDate: true,
      },
    });

    const monthlyBookings = {};

    bookings.forEach((booking) => {
      const month = new Date(booking.bookingDate)
        .toLocaleString("default", {
          month: "short",
        });

      monthlyBookings[month] =
        (monthlyBookings[month] || 0) + 1;
    });

    res.json(
      serialize({
        totalProjects,
        totalLeads,
        totalVisits,
        totalBookings,
        totalPayments,
        totalRevenue,
        totalAgreement,
        outstandingBalance,
        monthlyRevenue,
        monthlyBookings,
        recentBookings,
        recentPayments,
      })
    );

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: err.message,
    });

  }
};


schema prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  role      String   @default("admin")
  createdAt DateTime @default(now())
}

model Project {
  id             Int                  @id @default(autoincrement())
  title          String
  slug           String               @unique
  location       String
  city           String
  address        String
  projectType    String
  status         String
  projectStatus  String
  launchDate     DateTime?
  priceStarting  BigInt
  reraNumber     String?
  googleMapUrl   String?
  description    String
  featuredImage  String?
  possessionDate DateTime
  createdAt      DateTime             @default(now())
  amenities      Amenity[]
  bookings       Booking[]
  updates        ConstructionUpdate[]
  documents      Document[]
  floorPlans     FloorPlan[]
  gallery        Gallery[]
  leads          Lead[]
  siteVisits     SiteVisit[]
  towers         Tower[]
}

model Amenity {
  id        Int     @id @default(autoincrement())
  name      String
  icon      String?
  projectId Int
  project   Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
}

model Gallery {
  id           Int      @id @default(autoincrement())
  imageUrl     String
  thumbnail    String?
  caption      String?
  altText      String?
  category     String
  displayOrder Int      @default(0)
  isFeatured   Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  projectId    Int
  project      Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
}

model Lead {
  id Int @id @default(autoincrement())

  // Basic Details
  name  String
  phone String
  email String?

  // New Customer Information
  address String?
  city    String?
  state   String?
  pincode String?

  occupation String?
  company    String?

  panNumber    String?
  aadharNumber String?

  dateOfBirth DateTime?

  maritalStatus String?

  profilePhoto String?

  // Property Interest
  budget        String?
  configuration String?
  source        String?

  // Sales
  status LeadStatus @default(NEW)

  assignedTo   String?
  followUpDate DateTime?
  notes        String?

  projectId Int
  project   Project @relation(fields: [projectId], references: [id])

  siteVisits SiteVisit[]
  bookings   Booking[]

  customerDocuments CustomerDocument[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model SiteVisit {
  id        Int      @id @default(autoincrement())
  visitDate DateTime
  status    String   @default("Scheduled")
  leadId    Int
  projectId Int
  createdAt DateTime @default(now())
  remarks   String?
  visitTime String
  lead      Lead     @relation(fields: [leadId], references: [id], onDelete: Cascade)
  project   Project  @relation(fields: [projectId], references: [id])
}

model Booking {
  id Int @id @default(autoincrement())

  bookingNumber String @unique

  bookingDate DateTime @default(now())

  bookingAmount BigInt

  agreementValue BigInt

  unitId Int

  unit Unit @relation(fields:[unitId], references:[id])

  floor String?

  wing String?

  bookingStatus BookingStatus @default(PENDING)

  remarks String?

  createdAt DateTime @default(now())

  updatedAt DateTime @updatedAt

  leadId Int

  lead Lead @relation(fields: [leadId], references: [id], onDelete: Cascade)

  projectId Int

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)

  payments Payment[]
}

model FloorPlan {
  id         Int     @id @default(autoincrement())
  unitType   String
  carpetArea Float
  imageUrl   String
  price      BigInt
  projectId  Int
  project    Project @relation(fields: [projectId], references: [id])
}

model Document {
  id        Int     @id @default(autoincrement())
  title     String
  fileUrl   String
  type      String
  projectId Int
  project   Project @relation(fields: [projectId], references: [id])
}

model CustomerDocument {
  id Int @id @default(autoincrement())

  title String

  documentType String

  fileUrl String

  publicId String

  fileType String?

  fileSize Int?

  uploadedAt DateTime @default(now())

  leadId Int

  lead Lead @relation(fields: [leadId], references: [id], onDelete: Cascade)
}

model Payment {
  id Int @id @default(autoincrement())

  amount BigInt

  paymentDate DateTime @default(now())

  paymentMode String

  transactionId String?

  remarks String?

  bookingId Int

  booking Booking @relation(fields: [bookingId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
}

model Blog {
  id        Int      @id @default(autoincrement())
  title     String
  slug      String   @unique
  content   String
  image     String?
  published Boolean  @default(false)
  createdAt DateTime @default(now())
}

model Testimonial {
  id           Int     @id @default(autoincrement())
  customerName String
  rating       Int
  review       String
  image        String?
}

model ConstructionUpdate {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  imageUrl    String
  updateDate  DateTime
  projectId   Int
  project     Project  @relation(fields: [projectId], references: [id])
}

model Setting {
  id          Int     @id @default(autoincrement())
  companyName String
  email       String
  phone       String
  address     String
  facebook    String?
  instagram   String?
  youtube     String?
  whatsapp    String?
}

model Tower {

  id Int @id @default(autoincrement())

  name String

  description String?

  projectId Int

  project Project @relation(fields:[projectId], references:[id], onDelete: Cascade)

  floors Floor[]

  createdAt DateTime @default(now())

}

model Floor {

  id Int @id @default(autoincrement())

  floorNumber Int

  towerId Int

  tower Tower @relation(fields:[towerId], references:[id], onDelete: Cascade)

  units Unit[]

}

model Unit {

  id Int @id @default(autoincrement())

  unitNumber String

  configuration String

  carpetArea Float

  builtupArea Float?

  floorArea Float?

  facing String?

  parking String?

  balcony Int?

  bathroom Int?

  price BigInt

  plc BigInt?

  gst BigInt?

  maintenance BigInt?

  stampDuty BigInt?

  registration BigInt?

  status UnitStatus @default(AVAILABLE)

  floorId Int

  floor Floor @relation(fields:[floorId], references:[id], onDelete: Cascade)

  booking Booking?

  images UnitImage[]

  createdAt DateTime @default(now())

}

model UnitImage {

  id Int @id @default(autoincrement())

  imageUrl String

  publicId String

  unitId Int

  unit Unit @relation(fields:[unitId], references:[id], onDelete: Cascade)

}

model PriceHistory {

  id Int @id @default(autoincrement())

  oldPrice BigInt

  newPrice BigInt

  changedAt DateTime @default(now())

  unitId Int

  unit Unit @relation(fields:[unitId], references:[id], onDelete: Cascade)

}

enum LeadStatus {
  NEW
  CONTACTED
  SITE_VISIT
  NEGOTIATION
  BOOKED
  LOST
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}

enum UnitStatus {

  AVAILABLE

  BLOCKED

  BOOKED

  SOLD

  CANCELLED

}



middleware.auth.json
const jwt = require("jsonwebtoken");

module.exports = (req,res,next)=>{

 const token =
 req.headers.authorization?.split(" ")[1];

 if(!token){
   return res.status(401).json({
      message:"Unauthorized"
   });
 }

 try{

   const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
   );

   req.user = decoded;

   next();

 }catch(err){

   res.status(401).json({
      message:"Invalid Token"
   });

 }

}

frontend/app/admin/units/[id]/page.tsx

"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import API from "@/lib/api";

import UnitGallery from "@/components/unit/UnitGallery";
import UnitInfoCard from "@/components/unit/UnitInfoCard";
import PriceCard from "@/components/unit/PriceCard";
import CustomerCard from "@/components/unit/CustomerCard";
import BookingCard from "@/components/unit/BookingCard";

export default function UnitDetailsPage() {

  const { id } = useParams();

  const [unit, setUnit] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const loadUnit = async () => {

    try {

      const res = await API.get(`/units/${id}`);

      setUnit(res.data);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    if (id) {

      loadUnit();

    }

  }, [id]);

  if (loading) {

    return (

      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white text-2xl">

        Loading Unit...

      </div>

    );

  }

  if (!unit) {

    return (

      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-red-500 text-2xl">

        Unit not found.

      </div>

    );

  }

  return (

    <div className="min-h-screen bg-zinc-950 text-white p-8">

      {/* Page Header */}

      <div className="mb-8">

        <h1 className="text-4xl font-bold">

          Unit {unit.unitNumber}

        </h1>

        <p className="text-zinc-400 mt-2">

          {unit.floor?.tower?.project?.title} • {unit.floor?.tower?.name} • Floor {unit.floor?.floorNumber}

        </p>

      </div>

      {/* Gallery + Unit Info */}

      <div className="grid lg:grid-cols-2 gap-8">

        <UnitGallery
          unit={unit}
        />

        <UnitInfoCard
          unit={unit}
        />

      </div>

      {/* Price Breakdown */}

      <div className="mt-8">

        <PriceCard
          unit={unit}
        />

      </div>

      <div className="grid lg:grid-cols-2 gap-8 mt-8">

        <CustomerCard
            booking={unit.booking}
        />

        <BookingCard
            booking={unit.booking}
        />

        </div>

    </div>

  );

}

Server.js

require("dotenv").config();

const customerDocumentRoutes = require("./routes/customerDocumentRoutes");
const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();
const dashboardRoutes = require("./routes/dashboardRoutes");
const towerRoutes = require("./routes/towerRoutes");
const floorRoutes = require("./routes/floorRoutes");
const unitRoutes = require("./routes/unitRoutes");
const unitImageRoutes = require("./routes/unitImageRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const errorHandler = require("./middleware/errorHandler");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("ARC Backend Running");
});

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);

app.use(
  "/api/projects",
  require("./routes/projectRoutes")
);

app.use(
  "/api/leads",
  require("./routes/leadRoutes")
);

app.use(
  "/api/site-visits",
  require("./routes/siteVisitRoutes")
);

app.use(
  "/api/upload",
  require("./routes/uploadRoutes")
);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use(
  "/api/bookings",
  require("./routes/bookingRoutes")
);

app.use(
  "/api/payments",
  require("./routes/paymentRoutes")
);

app.use(
  "/api/customers",
  require("./routes/customerRoutes")
);

app.use(
  "/api/customer-documents",
  customerDocumentRoutes
);

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

app.use(
  "/api/towers",
  towerRoutes
);

app.use(
  "/api/floors",
  floorRoutes
);

app.use(
  "/api/units",
  unitRoutes
);

app.use(
  "/api/unit-images",
  unitImageRoutes
);

app.use(
  "/api/inventory",
  inventoryRoutes
);

// Global Error Handler (MUST BE LAST)
app.use(errorHandler);

app.listen(process.env.PORT || 5000, () => {
  console.log(
    `Server running on ${process.env.PORT || 5000}`
  );
});


frontend/app/admin/leads/new/page.tsx

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API from "@/lib/api";

export default function NewLead() {

  const router = useRouter();

  const [projects, setProjects] = useState([]);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    budget: "",
    configuration: "",
    source: "Website",
    status: "NEW",
    assignedTo: "",
    followUpDate: "",
    notes: "",
    projectId: ""
  });

  useEffect(() => {
    API.get("/projects").then((res) => {
      setProjects(res.data);
    });
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLSelectElement |
      HTMLTextAreaElement
    >
  ) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  const submit = async () => {

    try {

      await API.post("/leads", form);

      alert("Lead Created Successfully");

      router.push("/admin/leads");

    } catch (err:any) {

      alert(
        err.response?.data?.message ||
        "Failed to create lead"
      );

    }

  };

  return (

<div className="min-h-screen bg-zinc-950 text-white p-10">

<h1 className="text-4xl text-yellow-500 mb-8">

Add New Lead

</h1>

<div className="grid grid-cols-2 gap-5">

<input
name="name"
placeholder="Customer Name"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<input
name="phone"
placeholder="Phone"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<input
name="email"
placeholder="Email"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<input
name="budget"
placeholder="Budget"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<input
name="configuration"
placeholder="Configuration"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<input
name="assignedTo"
placeholder="Sales Executive"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<select
name="projectId"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
>

<option value="">
Select Project
</option>

{projects.map((p:any)=>(

<option
key={p.id}
value={p.id}
>

{p.title}

</option>

))}

</select>

<select
name="status"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
>

<option value="NEW">NEW</option>

<option value="CONTACTED">
CONTACTED
</option>

<option value="SITE_VISIT">
SITE VISIT
</option>

<option value="NEGOTIATION">
NEGOTIATION
</option>

<option value="BOOKED">
BOOKED
</option>

<option value="LOST">
LOST
</option>

</select>

<input
type="date"
name="followUpDate"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

<input
name="source"
placeholder="Lead Source"
className="p-3 bg-zinc-900 rounded"
onChange={handleChange}
/>

</div>

<textarea
name="notes"
placeholder="Notes"
className="w-full h-40 bg-zinc-900 rounded mt-6 p-4"
onChange={handleChange}
/>

<button
onClick={submit}
className="mt-8 bg-yellow-500 text-black px-8 py-3 rounded-xl font-bold"
>

Save Lead

</button>

</div>

  );

}