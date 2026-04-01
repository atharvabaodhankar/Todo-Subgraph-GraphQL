import hre from "hardhat";

async function main() {
  console.log("Deploying TodoContract to Polygon Amoy...");

  const { ethers } = await hre.network.connect();

  const TodoContract = await ethers.getContractFactory("TodoContract");
  const todo = await TodoContract.deploy();

  await todo.waitForDeployment();

  const address = await todo.getAddress();

  const deployTx = todo.deploymentTransaction();
  const receipt = await deployTx.wait();
  const startBlock = receipt.blockNumber;

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ TodoContract deployed!");
  console.log("📍 Address:    ", address);
  console.log("📦 Start Block:", startBlock);
  console.log("🔍 Explorer:   ", `https://amoy.polygonscan.com/address/${address}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
