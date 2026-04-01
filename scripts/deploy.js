import hre from "hardhat";

async function main() {
  console.log("Deploying TodoContract to Polygon Amoy...");

  const TodoContract = await hre.ethers.getContractFactory("TodoContract");
  const todo = await TodoContract.deploy();

  await todo.waitForDeployment();

  const address = await todo.getAddress();

  // Get deployment block — needed for The Graph
  const deployTx = todo.deploymentTransaction();
  const receipt = await deployTx.wait();
  const startBlock = receipt.blockNumber;

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ TodoContract deployed!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📍 Address:    ", address);
  console.log("📦 Start Block:", startBlock);
  console.log("🔍 Explorer:   ", `https://amoy.polygonscan.com/address/${address}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("⚠️  Save the address and start block — needed for The Graph!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});