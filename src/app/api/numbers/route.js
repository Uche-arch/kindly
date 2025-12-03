// import clientPromise from "";
import clientPromise from "../../../../lib/mongodb";


export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const numbers = await db.collection("numbers").find({}).toArray();
    return new Response(JSON.stringify(numbers), { status: 200 });
  } catch {
    return new Response("Failed to fetch numbers", { status: 500 });
  }
}

export async function POST(request) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const { number, network } = await request.json();

    // Prevent duplicates
    const exists = await db.collection("numbers").findOne({ number });
    if (exists) {
      return new Response(JSON.stringify({ error: "Number already exists" }), {
        status: 400,
      });
    }

    const result = await db
      .collection("numbers")
      .insertOne({ number, network });
    return new Response(JSON.stringify(result), { status: 201 });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to add number" }), {
      status: 500,
    });
  }
}
