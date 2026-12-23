"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
// Use params - Get values from the URL
// useRouter - Navigate to another page
import "../AptUdp.css"

export default function UpdateApt() {
  const { id } = useParams();
  const router = useRouter();
  const [buildingName, setBuildingName] = useState("");
  const [floor, setFloor] = useState("");
  const [flatNo, setFlatNo] = useState("");
  const [type, setType] = useState("");
  const [onRent, setOnRent] = useState("");

  async function loadApt() {
    try {
      const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");
      const data = await response.json();
      const apt = data.find((a) => a.Apt_ID == id);

      setBuildingName(apt.Building_Name);
      setFloor(apt.Floor);
      setFlatNo(apt.Flat_No);
      setType(apt.Type);
      setOnRent(String(apt.OnRent));

    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => { loadApt(); }, [id]);

  const updateApt = async () => {
    try {
      await fetch("https://localhost:44347/api/Rent/UpdateApt/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({
          Building_Name: buildingName,
          Floor: Number(floor),
          Flat_No: flatNo,
          Type: type,
          OnRent: onRent === "true",
        }),
      });

      alert("Property updated!!!");
      router.push("/AptGet");

    } catch (error) {
      console.log(error);
    }
  };


  return (
    <div className="Container-AptUpdate">
      <div className="Header_AptUpdate"><p>Update Apartment</p></div>

      <div className="Main-AptUpdate">
        <div className="Label-Input-UpdateApt">
          <label>Building name:</label>
          <input
            type="text"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
          />
        </div>

        <div className="Label-Input-UpdateApt">
          <label>Floor:</label>
          <input
            type="number"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
          />
        </div>

        <div className="Label-Input-UpdateApt">
          <label>Flat no:</label>
          <input
            type="text"
            value={flatNo}
            onChange={(e) => setFlatNo(e.target.value)}
          />
        </div>

        <div className="Label-Input-UpdateApt">
          <label>Type:</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">Select Type</option>
            <option value="1BHK">1BHK</option>
            <option value="2BHK">2BHK</option>
            <option value="Shop">Shop</option>
          </select>
        </div>

        <div className="Label-Input-UpdateApt">
          <label>On rent:</label>
          <select value={onRent} onChange={(e) => setOnRent(e.target.value)}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <button className="Update-Btn-Apt" onClick={updateApt}>
          Update Apartment
        </button>
      </div>
    </div>
  );
}