import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { loadWorkspace, saveWorkspace } from "@/lib/db/sync";
import type { WorkspaceData } from "@/lib/db/sync";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await loadWorkspace(session.user.id);
    return NextResponse.json(data);
  } catch (error) {
    console.error("[sync GET]", error);
    return NextResponse.json({ error: "Failed to load workspace" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = (await request.json()) as WorkspaceData;
    await saveWorkspace(session.user.id, data);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[sync PUT]", error);
    return NextResponse.json({ error: "Failed to save workspace" }, { status: 500 });
  }
}
