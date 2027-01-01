import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addFileComment,
  getGalleryById,
  updateFileCommentStatus,
} from "@/lib/db/repositories";
import { getCurrentSessionUser } from "@/lib/auth";
import type { FileComment } from "@/lib/types";

const createCommentSchema = z.object({
  fileId: z.string().min(1),
  text: z.string().min(1).max(1000),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const gallery = await getGalleryById(id);
  if (!gallery) return NextResponse.json({ error: "Gallery not found" }, { status: 404 });

  const body = await request.json();
  const parsed = createCommentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid comment" }, { status: 400 });

  const comment: FileComment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fileId: parsed.data.fileId,
    authorId: user.id,
    authorName: user.name,
    authorRole: user.role,
    text: parsed.data.text.trim(),
    status: "open",
    createdAt: new Date().toISOString(),
  };

  await addFileComment(parsed.data.fileId, comment);
  return NextResponse.json({ comment }, { status: 201 });
}

const patchCommentSchema = z.object({
  fileId: z.string().min(1),
  commentId: z.string().min(1),
  status: z.enum(["open", "inProgress", "done"]),
});

export async function PATCH(request: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user || (user.role !== "staff" && user.role !== "admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await request.json();
  const parsed = patchCommentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const updated = await updateFileCommentStatus(
    parsed.data.fileId,
    parsed.data.commentId,
    parsed.data.status
  );
  if (!updated) return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  return NextResponse.json({ comment: updated });
}

