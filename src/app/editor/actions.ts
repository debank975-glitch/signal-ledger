"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { categories } from "@/lib/content";
import {
  clearEditorSession,
  getEditorSession,
  setEditorSession,
  signInEditor,
} from "@/lib/editorial/auth";
import { supabaseRpc } from "@/lib/db/supabase-rest";

const allowedLabels = [
  "BREAKING",
  "ANALYSIS",
  "OPINION",
  "RESEARCH",
  "PRESS RELEASE",
  "EXPLAINER",
] as const;

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signIn(formData: FormData): Promise<void> {
  const email = formText(formData, "email");
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";
  if (!email || !password) redirect("/editor/login?error=credentials");

  let result;
  try {
    result = await signInEditor(email, password);
  } catch (error) {
    console.error("Editorial sign-in request failed:", error);
    redirect("/editor/login?error=unavailable");
  }

  if (!result.ok) {
    redirect(
      result.reason === "not-configured"
        ? "/editor/login?error=setup"
        : "/editor/login?error=credentials",
    );
  }

  await setEditorSession(result.accessToken, result.refreshToken, result.expiresIn);
  redirect("/editor");
}

export async function signOut(): Promise<void> {
  await clearEditorSession();
  redirect("/editor/login");
}

export async function publishStory(
  storyId: string,
  formData: FormData,
): Promise<void> {
  const editor = await getEditorSession();
  if (!editor) redirect("/editor/login");
  if (!uuidPattern.test(storyId)) redirect("/editor?error=invalid-story");

  const title = formText(formData, "title");
  const summary = formText(formData, "summary");
  const category = formText(formData, "category");
  const label = formText(formData, "label");
  const summaryStatus = formText(formData, "summaryStatus");
  if (
    title.length < 1 ||
    title.length > 240 ||
    summary.length < 1 ||
    summary.length > 600 ||
    !categories.some((item) => item.name === category) ||
    !allowedLabels.some((item) => item === label) ||
    (summaryStatus !== "human" && summaryStatus !== "ai-assisted")
  ) {
    redirect("/editor?error=invalid-fields");
  }

  try {
    await supabaseRpc<null>("publish_editorial_story", {
      p_story_id: storyId,
      p_action: "approve",
      p_actor_id: editor.id,
      p_title: title,
      p_summary: summary,
      p_category: category,
      p_label: label,
      p_summary_status: summaryStatus,
    });
  } catch (error) {
    console.error("Could not publish editorial story:", error);
    redirect("/editor?error=publish-failed");
  }

  revalidatePath("/");
  revalidatePath("/search");
  revalidatePath("/rss.xml");
  revalidatePath("/story/[slug]", "page");
  revalidatePath("/category/[slug]", "page");
  redirect("/editor?notice=published");
}

export async function hideStory(storyId: string): Promise<void> {
  const editor = await getEditorSession();
  if (!editor) redirect("/editor/login");
  if (!uuidPattern.test(storyId)) redirect("/editor?error=invalid-story");

  try {
    await supabaseRpc<null>("publish_editorial_story", {
      p_story_id: storyId,
      p_action: "hide",
      p_actor_id: editor.id,
    });
  } catch (error) {
    console.error("Could not hide editorial story:", error);
    redirect("/editor?error=hide-failed");
  }

  redirect("/editor?notice=hidden");
}

export async function restoreStory(storyId: string): Promise<void> {
  const editor = await getEditorSession();
  if (!editor) redirect("/editor/login");
  if (!uuidPattern.test(storyId)) redirect("/editor?error=invalid-story");

  try {
    await supabaseRpc<null>("publish_editorial_story", {
      p_story_id: storyId,
      p_action: "restore",
      p_actor_id: editor.id,
    });
  } catch (error) {
    console.error("Could not restore editorial story:", error);
    redirect("/editor?error=restore-failed");
  }

  redirect("/editor?notice=restored");
}
