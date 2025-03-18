import { NextResponse } from "next/server";
const SECRET = process.env.JWT_SECRET;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const repo_id = searchParams.get("repo_id");
    const installation_id = searchParams.get("installation_id");
    const owner = searchParams.get("owner");
    const repoName = searchParams.get("repo_name");
    console.log("repo_id:", repo_id);

    let rPrivate = false;
    let cIdentifier = false; // check if #Colliseam tag is present

    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/repos?installation_id=${installation_id}`, {
      method: "GET",
      // headers: {
      //   "X-Custom-Authorization": `Bearer ${SECRET}`,
      // },
    });
    const repositories = await response.json();
    // console.log("repositories:", repositories);
    const repo = repositories.find((repo: any) => repo.id === parseInt(repo_id!));
    console.log("repo:", repo);
    if (!repo) {
      return NextResponse.json({ error: "Repository not found" }, { status: 404 });
    }

    // Check if the repository is public
    if (repo.private) {
      rPrivate = true;
    }

    // Check if the repository has the #Colliseam tag

    const readmeResponse = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/check-readme?owner=${owner}&repo=${repoName}&installation_id=${installation_id}`,
      {
        method: "GET",
        // headers: {
        //   "X-Custom-Authorization": `Bearer ${SECRET}`,
        // },
      },
    );

    const readme = await readmeResponse.json();
    console.log("readme:", readme);
    if (readme.message.includes("README contains #Colliseam")) {
      cIdentifier = true;
    }

    return NextResponse.json({ private: rPrivate, hasIdentifier: cIdentifier }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: `Failed to check repository requirements (API): ${error}` }, { status: 500 });
  }
}
