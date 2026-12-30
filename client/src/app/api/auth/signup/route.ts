import { db } from "@db/src/prisma/db.ts";
import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // console.log("reached here")
    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
    // console.log("check point 2")
    const users = db.orm.public.User.select('user_id');
    const existingUser = await users.where({ email }).first();
    if (existingUser) {
      return NextResponse.json({ message: 'User already exists' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // console.log("check point 3")
    const user = await users.create({ name, email, password: hashedPassword });
    
    return NextResponse.json({ message: 'User created successfully', userId: user.user_id}, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}