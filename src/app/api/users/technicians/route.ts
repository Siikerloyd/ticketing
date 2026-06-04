import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { requireRole } from "@/lib/auth";

export async function GET() {
  try {
    const checkAdmin = await requireRole(["ADMIN"]);
    const session = await checkAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const technicians = await User.find({ role: "TECHNICIAN" })
      .select("_id fullName email skills")
      .lean();

    return NextResponse.json({
      technicians: technicians.map((t) => {
        let skillsArr: string[] = [];
        if (Array.isArray(t.skills)) {
          skillsArr = t.skills.filter((s) => typeof s === "string" && s.trim());
        } else if (typeof t.skills === "string" && t.skills) {
          skillsArr = t.skills.split(",").map((s) => s.trim()).filter(Boolean);
        }
        return {
          id: String(t._id),
          fullName: t.fullName,
          email: t.email,
          skills: skillsArr,
        };
      }),
    });
  } catch (err) {
    console.error("Get technicians error:", err);
    return NextResponse.json(
      { error: "Failed to fetch technicians" },
      { status: 500 }
    );
  }
}
