"use client";
import { useState, useEffect } from "react";
import "./RentAdd.css";

export default function AddRent() {
  const [renters, setRenters] = useState([]);
  const [apts, setApts] = useState([]);
  const [renterId, setRenterId] = useState("");
  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [fullPayment, setFullPayment] = useState("");
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);

  async function loadData() {
    try {
      const renterResponse = await fetch("https://localhost:44347/api/Renter/GetAllRenters");
      setRenters(await renterResponse.json());

      const aptResponse = await fetch("https://localhost:44347/api/Apt/GetAllApt");
      setApts(await aptResponse.json());

    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // how to put the Renter ID and Autofill the Building name 
  const renter = renters.find((r) => r.RenterID == renterId);    //Finds the matching renter
  const renterAptId = renter ? (renter.Apt_ID ?? renter.Apt_Id) : "";     //Pull that renters apartment ID
  const apt = apts.find((a) => a.Apt_ID == renterAptId);                  //Find the apartment that matches that ID
  const buildingName = apt ? apt.Building_Name : ""; //Read the building name off that apartment and store it in BName

  const addRent = async () => {
    try {
      const formData = new FormData();    // FormData is special container built exactly for sending files
      formData.append("file", file);      // Puts your picture into it under the name file

      const uploadResponse = await fetch("https://localhost:44347/api/Rent/UploadReceipt", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadResponse.json();

      const response = await fetch("https://localhost:44347/api/Rent/AddRent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({
          Renter_ID: Number(renterId),
          Apt_ID: apt.Apt_ID,
          Month: month,
          Upload_Img: uploadData.path,
          Transaction_ID: transactionId === "" ? null : Number(transactionId),
          FullPayment: fullPayment === "true",
          Amount: Number(amount),
        }),
      });

      alert("Rent added!!!");

      setRenterId("");
      setMonth("");
      setAmount("");
      setTransactionId("");
      setFullPayment("");
      setFile(null);
      setFileKey(fileKey + 1);
      
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="Rent-Container">
      <div className="Header_Rents-Add">
        <p>Add rent</p>
      </div>

      <div className="Form-Img">
        <div className="AddRent-Img"><p>Lorem ipsum dolor si Lorem ipsum dolor si Lorem </p></div>
        <div className="Form-RentAdd">
        <div className="Label-Input-AddRent">
          <label>Renter ID:</label>
          <input
            type="number"
            placeholder="Enter your Renter ID"
            value={renterId}
            onChange={(e) => setRenterId(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRent">
          <label>Building:</label>
          <input
            type="text"
            placeholder="Auto filled"
            value={buildingName}
            readOnly
          />
        </div>

        <div className="Label-Input-AddRent">
          <label>Month:</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRent">
          <label>Amount:</label>
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRent">
          <label>Transaction ID:</label>
          <input
            type="number"
            placeholder="Transaction ID"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRent">
          <label>Full payment:</label>
          <select value={fullPayment} onChange={(e) => setFullPayment(e.target.value)}>
            <option value="">Select</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div className="Label-Input-AddRent">
          <label>Receipt image:</label>
          <input
            key={fileKey}
            type="file"
            accept="image/png, image/jpeg"  //Only Accept image with extension of png,jpeg
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <button className="Add-Btn-Rent" onClick={addRent}> Add Rent </button>
      </div>
      </div>
      
    </div>
  );
}