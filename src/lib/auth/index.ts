import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    GitHub({
      authorization: { params: { scope: "read:user user:email" } },
    }),
  ],
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    authorized({ auth: session, request }) {
      const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
      const isLoginPage = request.nextUrl.pathname === "/admin/login";

      if (isLoginPage) {
        return true;
      }

      if (isAdminRoute) {
        if (!session?.user) return false;

        // Restrict to allowed admin emails (case-insensitive)
        const allowedEmails =
          process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim().toLowerCase()) ?? [];
        if (allowedEmails.length > 0) {
          const userEmail = session.user.email?.toLowerCase() ?? "";
          return allowedEmails.includes(userEmail);
        }

        return true;
      }

      return true;
    },
  },
});
