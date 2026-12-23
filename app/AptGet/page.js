"use client";
import { useState } from "react";
import { useEffect } from "react";
import "./AptGet.css"
import Link from "next/link";
import { IoMdSettings } from "react-icons/io";

export default function AptPage() {
  const [apts, setApts] = useState([]);

  async function getApts() {
    const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");
    const data = await response.json();
    setApts(data);
  }
  useEffect(() => { getApts(); }, []);

  return (
    <div className="Container-Apt">
      <div className="Header_Apt">
      <p>Apartments details</p>
      <Link className="Add-Apt_Btn" href="/AptAdd">Add Property</Link>
      </div>

     <div className="Card-List-Apt">
      {apts.map((apt) => (
        <div className="AptCard" key={apt.Apt_ID}>          
          <div className="Build-Update">
          <h3>{apt.Building_Name}</h3>
          <Link href={"/AptUpd/" + apt.Apt_ID}><IoMdSettings size={20}/></Link>
          </div>

          <p className="Row-Apt">Floor: <span>{apt.Floor}</span></p>
          <p className="Row-Apt">Flat no: <span>{apt.Flat_No}</span></p>
          <p className="Row-Apt">Type: <span>{apt.Type}</span></p>
          <p className="Row-Apt">On Rent: <span className={apt.OnRent ? "Badge-Yes" : "Badge-No"}>{apt.OnRent ? "Yes" : "No"}</span></p>
        </div>
      ))}
    </div>
    </div>
  );
}

