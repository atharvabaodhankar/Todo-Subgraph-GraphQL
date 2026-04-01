import hre from "hardhat";

async function main() {
  const CONTRACT_ADDRESS = "0x9D25Ebc4a5a8949731F63651e97570C7125b8eC6";

  const { ethers } = await hre.network.connect();

  const TodoContract = await ethers.getContractAt(
    "TodoContract",
    CONTRACT_ADDRESS
  );

  console.log("Creating todos on Polygon Amoy...\n");

  const tx1 = await TodoContract.createTodo("Learn The Graph");
  await tx1.wait();
  console.log("✅ Created: Learn The Graph");

  const tx2 = await TodoContract.createTodo("Build Socio3 subgraph");
  await tx2.wait();
  console.log("✅ Created: Build Socio3 subgraph");

  const tx3 = await TodoContract.createTodo("Win IGNITION HACKVERSE 2026");
  await tx3.wait();
  console.log("✅ Created: Win IGNITION HACKVERSE 2026");

  const tx4 = await TodoContract.createTodo("Deploy to Polygon mainnet");
  await tx4.wait();
  console.log("✅ Created: Deploy to Polygon mainnet");

  // Complete the first one
  const tx5 = await TodoContract.completeTodo(1);
  await tx5.wait();
  console.log("✅ Completed todo #1");

  // Delete the second one
  const tx6 = await TodoContract.deleteTodo(2);
  await tx6.wait();
  console.log("✅ Deleted todo #2");

  console.log("\n⏳ Wait 30-60 seconds, then check The Graph Playground");
  console.log("📊 Also check: https://amoy.polygonscan.com/address/" + CONTRACT_ADDRESS);
}

main().catch(console.error);