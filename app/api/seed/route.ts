import { NextResponse } from "next/server";

// Operational database utilities are not exposed over HTTP.
export function GET() { return NextResponse.json({ message: "Not found" }, { status: 404 }); }
export function POST() { return NextResponse.json({ message: "Not found" }, { status: 404 }); }
