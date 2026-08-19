import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes("YOUR_PROJECT")) {
    const path = request.nextUrl.pathname;
    if (path.startsWith("/admin") && path !== "/admin") {
      const login = request.nextUrl.clone();
      login.pathname = "/admin";
      return NextResponse.redirect(login);
    }
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isLogin = path === "/admin";
  const isAdminApp = path.startsWith("/admin") && !isLogin;

  if (isAdminApp) {
    if (!user) {
      const login = request.nextUrl.clone();
      login.pathname = "/admin";
      login.searchParams.set("next", path);
      return NextResponse.redirect(login);
    }

    const { data: admin } = await supabase
      .from("admin_users")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (!admin) {
      await supabase.auth.signOut();
      const login = request.nextUrl.clone();
      login.pathname = "/admin";
      login.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(login);
    }
  }

  if (isLogin && user) {
    const { data: admin } = await supabase
      .from("admin_users")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (admin) {
      const dashboard = request.nextUrl.clone();
      dashboard.pathname = "/admin/dashboard";
      return NextResponse.redirect(dashboard);
    }
  }

  return supabaseResponse;
}
