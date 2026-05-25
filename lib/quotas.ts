import type { User } from "@prisma/client";

const FREE_MONTHLY_GENERATIONS = 5;
const FREE_MAX_SAVED_RESUMES = 3;

/** Resets monthly counter if we're in a new calendar month (simple, scalable enough for v1). */
export function withResetMonthlyGenerations(user: User): { user: User; reset: boolean } {
  const now = new Date();
  const resetAt = new Date(user.monthResetAt);
  const sameMonth =
    resetAt.getFullYear() === now.getFullYear() && resetAt.getMonth() === now.getMonth();
  if (sameMonth) {
    return { user, reset: false };
  }
  return {
    user: {
      ...user,
      generationsThisMonth: 0,
      monthResetAt: now,
    },
    reset: true,
  };
}

export function canGenerateFree(user: User): boolean {
  if (user.plan === "pro") return true;
  const { user: u } = withResetMonthlyGenerations(user);
  return u.generationsThisMonth < FREE_MONTHLY_GENERATIONS;
}

export function canSaveResumeFree(savedCount: number, user: User): boolean {
  if (user.plan === "pro") return true;
  return savedCount < FREE_MAX_SAVED_RESUMES;
}

export { FREE_MONTHLY_GENERATIONS, FREE_MAX_SAVED_RESUMES };
