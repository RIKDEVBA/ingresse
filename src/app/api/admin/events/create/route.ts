import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    const { name, date, location } = data;

    if (!name || !date || !location) {
      return NextResponse.json(
        { error: 'Nome, data e local são obrigatórios' },
        { status: 400 }
      );
    }

    const newEvent = await prisma.event.create({
      data: {
        name,
        date: new Date(date),
        location
      }
    });

    return NextResponse.json(newEvent, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar evento:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
