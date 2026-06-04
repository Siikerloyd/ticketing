import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getSession, requireRole } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.userId)
      .select("fullName email phone role skills")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let skillsArr: string[] = [];
    if (Array.isArray(user.skills)) {
      skillsArr = user.skills.filter((s) => typeof s === "string" && s.trim());
    } else if (typeof user.skills === "string" && user.skills) {
      skillsArr = user.skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    return NextResponse.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        skills: skillsArr,
      },
    });
  } catch (err) {
    console.error("Get profile error:", err);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const checkTech = await requireRole(["TECHNICIAN"]);
    const techSession = await checkTech();
    if (!techSession) {
      return NextResponse.json(
        { error: "Only technicians can update skills" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { skills } = body;

    await connectDB();

    const skillsArray = Array.isArray(skills)
      ? skills.filter((s: unknown) => typeof s === "string" && String(s).trim()).map((s: string) => String(s).trim())
      : [];
    const skillsStr = skillsArray.join(",");

    const updated = await User.findByIdAndUpdate(
      session.userId,
      { $set: { skills: skillsStr } },
      { new: true }
    )
      .select("fullName email phone role skills")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let skillsArr: string[] = [];
    if (Array.isArray(updated.skills)) {
      skillsArr = updated.skills.filter((s) => typeof s === "string" && s.trim());
    } else if (typeof updated.skills === "string" && updated.skills) {
      skillsArr = updated.skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    return NextResponse.json({
      user: {
        id: updated._id,
        fullName: updated.fullName,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        skills: skillsArr,
      },
    });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
