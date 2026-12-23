"use client";
import { useState } from "react";
import { useEffect } from "react";
import "./RentGet.css";

export default function RentsPage() {
  const [apts, setApts] = useState([]);
  const [buildingName, setBuildingName] = useState("");
  const [aptId, setAptId] = useState("");
  const [renters, setRenters] = useState([]);
  const [statements, setStatements] = useState([]);
  const [bankCards, setBankCards] = useState([]);

  async function getApts() {
    const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");
    const data = await response.json();
    setApts(data);
  }

  async function getRenters() {
    const response = await fetch("https://localhost:44347/api/Renter/GetAllRenters");
    const data = await response.json();
    setRenters(data);
  }

  async function getStatements() {
    const response = await fetch("https://localhost:44347/api/BankStatement/GetAllStatements");
    setStatements(await response.json());
  }

  useEffect(() => { getRenters(); getApts(); getStatements(); }, []);

  //Get building names with no duplicate
  const buildingNames = [...new Set(apts.map((a) => a.Building_Name))];

  //Get flats for building which is selected
  const flatsInBuilding = apts.filter((a) => a.Building_Name === buildingName);

  function handleSearch() {
    setBankCards(getBankPayments());
  }

  // Building name for an apartment ID
  function getBuildingName(aptId) {
    const apt = apts.find((a) => a.Apt_ID == aptId);
    return apt ? apt.Building_Name : "";
  }

  // Lowercase, and remove spaces and symbols so the match is forgiving
  function clean(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function getFlatRenterName() {
    const renter = renters.find((r) => r.Apt_ID == aptId);
    return renter ? renter.Renter_Name : "";
  }

  // Bank credits that carry a renter's note, for the selected flat
  function getBankPayments() {
    const renter = renters.find((r) => r.Apt_ID == aptId);
    if (!renter) return [];

    const note = clean(getBuildingName(aptId) + "-" + renter.Renter_Name);
    return statements.filter((s) => s.Credits != null && clean(s.Particulars).includes(note));
  }

  return (
    <div className="Rent-Container">
      <div className="Header_Rents">
        <p>Rents details</p>

        <div className="DropDown-Rent">
          <select
            value={buildingName}
            onChange={(e) => {
              setBuildingName(e.target.value);
              setAptId("");
            }}
          >
            <option value="">Select Building</option>
            {buildingNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="DropDown-Rent">
          <select value={aptId} onChange={(e) => setAptId(e.target.value)}>
            <option value="">Select Flat</option>
            {flatsInBuilding.map((apt) => (
              <option key={apt.Apt_ID} value={apt.Apt_ID}>{apt.Flat_No}</option>
            ))}
          </select>
        </div>

        <button className="GetRent-Btn" onClick={handleSearch}>Search</button>
      </div>

      <hr />

      <div className="Card-List">
        {bankCards.map((item) => (
          <div className="RentCard-State" key={item.ID}>
            <p className="Row-Rent">Name: <span>{getFlatRenterName()}</span></p>
            <hr/>
            <p className="Row-Rent">Date: <span>{item.Transaction_Date}</span></p>
            <hr/>
            <p className="Row-Rent">Amount: <span>{item.Credits}</span></p>
            <hr/>
            <p className="Qr-Particulars">{item.Particulars}</p>
          </div>
        ))}
      </div>
    </div>
  );
}