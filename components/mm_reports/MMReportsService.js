
import API_CONFIG, { getApiUrl2 } from "@/config/apiConfig2";
 async function targetAnalysis(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.TARGET_ANALYSIS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}


async function targetAnalysisSector(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.TARGET_ANALYSIS_SECTOR), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();
    
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function maturities(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_MATURITIES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();
    
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}


async function clientmaturities(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_CLIENT_MATURITIES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();

    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}


async function depositmaturities(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_DEPOSIT_MATURITIES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();
    
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function bondmaturities(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_BOND_MATURITIES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();
    
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function clientbondmaturities(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_CLIENT_BOND_MATURITIES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();
    
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}


async function unsettledFunds(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_UNSETTLED_FUNDS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();

    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);

    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function counterpartyLimits(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_COUNTERPARTY_LIMITS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();

    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function managedFunds(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_MANAGED_FUNDS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const pdfBlob = await response.blob();
    
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function cashforecast(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_CASHFORECAST), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function outstandingAllocations(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_OUTSTANDING_ALLOCATIONS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}


async function exposureBond(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_EXPOSURE_BOND), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function exposureClientBond(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_EXPOSURE_CLIENT_BOND), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function exposureClient(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_EXPOSURE_CLIENT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function exposureList(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_EXPOSURE_LIST), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        date: props.date
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function purchases(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_PURCHASES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function bond_purchases(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_BOND_PURCHASES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function client_bond_purchases(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_BOND_PURCHASES), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function prescribed_bonds(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_PRESCRIBED_BONDS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);


    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function unprescribed_bonds(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_UNPRESCRIBED_BONDS), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);


    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function prescribed_client(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_PRESCRIBED_CLIENT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);


    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

async function unprescribed_client(props) {
  try {

    const response = await fetch(getApiUrl2(API_CONFIG.MMREPORTS.MONEY_MARKET_UNPRESCRIBED_CLIENT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },  
      body: JSON.stringify({
        startDate: props.startDate,
        endDate: props.endDate
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);


    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }

}

export  { targetAnalysis, targetAnalysisSector, maturities,clientmaturities, depositmaturities,
   bondmaturities,clientbondmaturities,unsettledFunds,counterpartyLimits,managedFunds,cashforecast,
   outstandingAllocations,exposureBond,exposureClientBond,exposureClient,exposureList,purchases,bond_purchases,
   client_bond_purchases,prescribed_bonds,unprescribed_bonds,prescribed_client,unprescribed_client
 }; 
 