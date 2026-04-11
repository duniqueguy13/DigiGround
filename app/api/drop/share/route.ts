import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');

    // Demo mode - return mock file info
    return NextResponse.json({
      id: fileId,
      name: 'example-file.pdf',
      size: 1024000,
      url: `https://r2.blurr.cloud/drop/demo/${fileId}`,
      shareUrl: `http://localhost:3000/${fileId}`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      hasPassword: false,
      isLocked: false,
    });
  } catch (error) {
    console.error('Share fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch file' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Demo mode - simulate successful update
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Share update error:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
