document.addEventListener("DOMContentLoaded", () => {
  const API_KEY = "E6TZM8EDB2HT8PT9H37QQ6TT78VWV2MEQ6";
  const API_URL = `https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey=${API_KEY}`;

  const currentPriceEl = document.getElementById("currentPrice");
  const predictedPriceEl = document.getElementById("predictedPrice");
  const slowTierEl = document.getElementById("slowTier");
  const avgTierEl = document.getElementById("avgTier");
  const fastTierEl = document.getElementById("fastTier");
  const gasLimitInput = document.getElementById("gasLimitInput");
  const costOutput = document.getElementById("costOutput");

  const refreshBtn = document.getElementById("refreshBtn");
  const calcBtn = document.getElementById("calcBtn");

  let selectedGasPrice = null; 

  async function fetchGasData() {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();

      if (data.status === "1") {
        const gas = data.result;
        const values = {
          current: parseFloat(gas.ProposeGasPrice),
          predicted: parseFloat(gas.suggestBaseFee).toFixed(1),
          slow: parseFloat(gas.SafeGasPrice),
          average: parseFloat(gas.ProposeGasPrice),
          fast: parseFloat(gas.FastGasPrice),
        };
        updateUI(values);
      } else {
        currentPriceEl.textContent = "API error";
        console.error("API error:", data.message);
      }
    } catch (err) {
      currentPriceEl.textContent = "Network error";
      console.error("Fetch error:", err);
    }
  }

  function updateUI(data) {
    currentPriceEl.textContent = `${data.current} gwei`;
    predictedPriceEl.textContent = `${data.predicted} gwei`;
    slowTierEl.textContent = `${data.slow} gwei`;
    avgTierEl.textContent = `${data.average} gwei`;
    fastTierEl.textContent = `${data.fast} gwei`;

    
    selectedGasPrice = data.average;
    highlightTier("avg");

    
    slowTierEl.onclick = () => {
      selectedGasPrice = data.slow;
      highlightTier("slow");
    };
    avgTierEl.onclick = () => {
      selectedGasPrice = data.average;
      highlightTier("avg");
    };
    fastTierEl.onclick = () => {
      selectedGasPrice = data.fast;
      highlightTier("fast");
    };
  }

  function highlightTier(selected) {
    slowTierEl.classList.remove("underline");
    avgTierEl.classList.remove("underline");
    fastTierEl.classList.remove("underline");

    if (selected === "slow") slowTierEl.classList.add("underline");
    else if (selected === "avg") avgTierEl.classList.add("underline");
    else if (selected === "fast") fastTierEl.classList.add("underline");
  }

  function estimateCost() {
    const gasLimit = parseInt(gasLimitInput.value.trim());

    if (isNaN(gasLimit) || gasLimit <= 0) {
      costOutput.textContent = "Estimated Cost: Invalid gas limit.";
      return;
    }

    if (!selectedGasPrice) {
      costOutput.textContent = "Estimated Cost: No gas tier selected.";
      return;
    }

    const gweiToEth = 1e-9;
    const costInEth = gasLimit * selectedGasPrice * gweiToEth;

    costOutput.textContent = `Estimated Cost: ~${costInEth.toFixed(6)} ETH`;
  }

  refreshBtn.addEventListener("click", fetchGasData);
  calcBtn.addEventListener("click", estimateCost);
  setInterval(fetchGasData, 12000);
  fetchGasData();
});
