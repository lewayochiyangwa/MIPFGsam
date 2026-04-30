import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SiteHeader } from "../site-header";
import { Input } from "@/components/ui/input"
import { Button as ShadcnButton } from "@/components/ui/button"
import { FaSave, FaSpinner, FaCheck, FaTimes } from "react-icons/fa";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const Licensex = () => {
  const [licenseText, setLicenseText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileContent, setFileContent] = useState("");
  const [isEditingManually, setIsEditingManually] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setValidationResult(null);
    setError("");
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      setFileContent(content);
      setLicenseText(content);
    };
    reader.readAsText(file);
    
    setIsEditingManually(true);
  };

  // Handle manual text input
  const handleManualInput = (e) => {
    setLicenseText(e.target.value);
    setIsEditingManually(true);
    setValidationResult(null);
    setError("");
  };

  // Format license text for JSON
  const formatLicenseForJson = (license) => {
    // Remove extra whitespace and properly escape the string
    return license
      .trim()
      .replace(/\\/g, '\\\\') // Escape backslashes
      .replace(/"/g, '\\"')   // Escape quotes
      .replace(/\n/g, '\\n')  // Escape newlines
      .replace(/\r/g, '\\r')  // Escape carriage returns
      .replace(/\t/g, '\\t'); // Escape tabs
  };

  // Post license to validation endpoint - FIXED VERSION
  const handleSave = async () => {
    if (!licenseText.trim()) {
      alert("Error: License text cannot be empty");
      return;
    }

    setIsLoading(true);
    setValidationResult(null);
    setError("");
    setShowSuccess(false);

    try {
      // Create the request body with properly formatted license key
      const requestBody = {
        licenseKey: licenseText.trim()
      };

      console.log("Sending request with body:", requestBody);
      
      const response = await fetch('http://localhost:93/gsam_license/validate_license.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody, null, 2)
      });

      console.log("Response status:", response.status);
      
      // First, check if we got any response at all
      if (!response.ok) {
        let errorText;
        try {
          errorText = await response.text();
          console.log("Error response text:", errorText);
        } catch (e) {
          errorText = `No response body. Status: ${response.status}`;
        }
        
        throw new Error(`Server returned ${response.status}: ${errorText}`);
      }

      // Try to parse the response as JSON
      let data;
      try {
        const responseText = await response.text();
        console.log("Response text:", responseText);
        
        if (!responseText.trim()) {
          throw new Error("Empty response from server");
        }
        
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Failed to parse JSON:", parseError);
        throw new Error(`Invalid JSON response from server: ${parseError.message}`);
      }
      
      // Check if the response indicates success
      if (data.error || data.status === 'error') {
        throw new Error(data.error || data.message || "Unknown server error");
      }

      // Success!
      setValidationResult({
        success: true,
        data: data,
        timestamp: new Date().toLocaleTimeString()
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

      // Show success message
      const successMessage = data.message || "License validated successfully!";
      alert(`${successMessage}\n\nTimestamp: ${new Date().toLocaleTimeString()}`);

      // Store in localStorage
      localStorage.setItem('gsamLicense', licenseText.trim());
      localStorage.setItem('gsamLicenseValidation', JSON.stringify(data));

    } catch (err) {
      console.error('Error validating license:', err);
      const errorMsg = `Validation failed: ${err.message}`;
      setError(errorMsg);
      setValidationResult({
        success: false,
        error: err.message,
        timestamp: new Date().toLocaleTimeString()
      });
      
      // Show detailed error alert
      alert(`Error: ${errorMsg}\n\nPlease check:\n1. Server is running at http://localhost:93\n2. PHP file exists and is accessible\n3. License format is correct`);
    } finally {
      setIsLoading(false);
    }
  };

  // Alternative: Try with FormData instead of JSON
  const handleSaveFormData = async () => {
    if (!licenseText.trim()) {
      alert("Error: License text cannot be empty");
      return;
    }

    setIsLoading(true);
    setValidationResult(null);
    setError("");
    setShowSuccess(false);

    try {
      // Try using FormData instead of JSON
      const formData = new FormData();
      formData.append('licenseKey', licenseText.trim());

      console.log("Sending FormData request");
      
      const response = await fetch('http://localhost:93/gsam_license/validate_license.php', {
        method: 'POST',
        body: formData
        // Don't set Content-Type header for FormData
      });

      console.log("Response status:", response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      setValidationResult({
        success: true,
        data: data,
        timestamp: new Date().toLocaleTimeString()
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

      alert(`License validated successfully!\n\nTimestamp: ${new Date().toLocaleTimeString()}`);

      localStorage.setItem('gsamLicense', licenseText.trim());
      localStorage.setItem('gsamLicenseValidation', JSON.stringify(data));

    } catch (err) {
      console.error('Error validating license with FormData:', err);
      const errorMsg = `Validation failed: ${err.message}`;
      setError(errorMsg);
      setValidationResult({
        success: false,
        error: err.message,
        timestamp: new Date().toLocaleTimeString()
      });
      
      alert(`Error: ${errorMsg}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Clear all inputs
  const handleClear = () => {
    setLicenseText("");
    setFileName("");
    setFileContent("");
    setIsEditingManually(false);
    setValidationResult(null);
    setError("");
    setShowSuccess(false);
  };

  // Test endpoint connection
  const testConnection = async () => {
    try {
      const response = await fetch('http://localhost:93/gsam_license/validate_license.php', {
        method: 'GET',
      });
      alert(`Connection test: ${response.status} ${response.statusText}`);
    } catch (err) {
      alert(`Cannot connect to server: ${err.message}`);
    }
  };

  // Load saved license on component mount
  useEffect(() => {
    const savedLicense = localStorage.getItem('gsamLicense');
    if (savedLicense) {
      setLicenseText(savedLicense);
      setIsEditingManually(true);
      
      const savedValidation = localStorage.getItem('gsamLicenseValidation');
      if (savedValidation) {
        try {
          setValidationResult({
            success: true,
            data: JSON.parse(savedValidation),
            timestamp: 'Previously validated'
          });
        } catch (e) {
          console.error('Error parsing saved validation:', e);
        }
      }
    }
  }, []);

  return (
    <div>
      <SiteHeader />
      <div className="mt-10 ml-20 w-200 max-w-4xl">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>
              License <span className="text-sm italic text-emerald-500">Configuration</span>
            </CardTitle>
            <CardDescription>
              Upload or enter your GSAM license key for validation
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* File Upload Section */}
            <div className="space-y-2">
              <Label htmlFor="license-file">Upload License File</Label>
              <div className="flex items-center space-x-2">
                <Input
                  id="license-file"
                  type="file"
                  accept=".txt,.text,.lic,.license"
                  onChange={handleFileUpload}
                  className="cursor-pointer"
                />
                {fileName && (
                  <span className="text-sm text-gray-500">
                    Uploaded: {fileName}
                  </span>
                )}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or enter manually
                </span>
              </div>
            </div>

            {/* Manual Input Section */}
            <div className="space-y-2">
              <Label htmlFor="license-input">License Content</Label>
              <Textarea
                id="license-input"
                placeholder="Paste your GSAM license key here..."
                value={licenseText}
                onChange={handleManualInput}
                className="min-h-[150px] font-mono text-sm"
                rows={8}
              />
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  {licenseText.length} characters
                  {fileContent && isEditingManually && (
                    <span className="ml-2 italic">
                      (modified from file)
                    </span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClear}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Clear All
                </Button>
              </div>
            </div>

            {/* Debug Information */}
            {licenseText && (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
                <p className="text-sm font-medium mb-2">Debug Information:</p>
                <p className="text-xs text-gray-600 mb-1">First 100 chars: {licenseText.substring(0, 100)}...</p>
                <p className="text-xs text-gray-600">Has newlines: {licenseText.includes('\n') ? 'Yes' : 'No'}</p>
              </div>
            )}

            {/* Success Message */}
            {showSuccess && (
              <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded-md">
                <div className="flex items-center">
                  <FaCheck className="h-5 w-5 mr-2" />
                  <span className="font-medium">License validated successfully!</span>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
                <div className="flex items-center">
                  <FaTimes className="h-5 w-5 mr-2" />
                  <span className="font-medium">{error}</span>
                </div>
              </div>
            )}

            {/* Button Group */}
            <div className="flex flex-wrap gap-2 pt-4">
              <ShadcnButton
                variant="outline"
                onClick={handleClear}
                disabled={isLoading}
              >
                Reset
              </ShadcnButton>
              
              <ShadcnButton
                variant="outline"
                onClick={testConnection}
                disabled={isLoading}
              >
                Test Connection
              </ShadcnButton>
              
              <ShadcnButton
                onClick={handleSave}
                disabled={!licenseText.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    <FaSave className="w-4 h-4 mr-2" />
                    Validate License (JSON)
                  </>
                )}
              </ShadcnButton>
              
              <ShadcnButton
                onClick={handleSaveFormData}
                disabled={!licenseText.trim() || isLoading}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <FaSave className="w-4 h-4 mr-2" />
                Validate (FormData)
              </ShadcnButton>
            </div>
          </CardContent>
        </Card>

        {/* License Preview Card */}
        {licenseText && (
          <Card className="shadow-lg mt-6">
            <CardHeader>
              <CardTitle className="text-lg flex justify-between items-center">
                <span>License Preview</span>
                {validationResult && (
                  <span className={`text-xs px-2 py-1 rounded-full ${validationResult.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {validationResult.success ? 'Validated' : 'Invalid'}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-md border">
                <pre className="text-sm whitespace-pre-wrap font-mono overflow-auto max-h-[300px]">
                  {licenseText}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Troubleshooting Guide */}
        <Card className="shadow-lg mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Troubleshooting 400 Error</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <p><strong>Common causes of 400 Bad Request:</strong></p>
              <ol className="list-decimal pl-5 space-y-2">
                <li>Malformed JSON (check console for errors)</li>
                <li>Server expecting different parameter name</li>
                <li>License text contains invalid characters</li>
                <li>Server not running or PHP file missing</li>
                <li>CORS issues (check browser console)</li>
              </ol>
              
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="font-medium mb-1">Quick test:</p>
                <p>Open browser console (F12) and run:</p>
                <pre className="bg-gray-100 p-2 rounded text-xs mt-1">
{`fetch('http://localhost:93/gsam_license/validate_license.php', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({licenseKey: 'test'})
})
.then(r => r.text())
.then(console.log)
.catch(console.error)`}</pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Re-export Button from shadcn to avoid naming conflict
const Button = ShadcnButton;

export default Licensex;