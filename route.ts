import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { teams, players } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params;
  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, parseInt(teamId)));

  if (!team) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  const roster = await db
    .select()
    .from(players)
    .where(eq(players.teamId, team.id));

  return NextResponse.json({ ...team, roster });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params;
  const body = await req.json();

  const [updated] = await db
    .update(teams)
    .set(body)
    .where(eq(teams.id, parseInt(teamId)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Team not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ teamId: string }> }
) {
  const { teamId } = await params;
  await db.delete(teams).where(eq(teams.id, parseInt(teamId)));
  return NextResponse.json({ success: true });
}
