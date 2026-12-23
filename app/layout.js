"use client"
import Link from "next/link";
import "./globals.css";
import { FaBuilding } from "react-icons/fa6";
import { IoPeople } from "react-icons/io5";
import { FaRegMoneyBillAlt } from "react-icons/fa";
import { MdLibraryAdd } from "react-icons/md";
import { MdContactPage } from "react-icons/md";
import { MdSpeakerNotes } from "react-icons/md";
import { PiOfficeChairFill } from "react-icons/pi";
import { usePathname } from "next/navigation";


// export const metadata = {
//   title: "Rent Tracker",
// };


export default function RootLayout({ children }) {
  const pathname = usePathname();   // current page

  function btnClass(path) {
    return pathname.startsWith(path) ? "Sidebar-Active" : "";
  }

  return (
    <html lang="en">
      <body>
        <div className="container">

       <div className="Sidebar">
          <p className="Logo-fp">Rent tracker</p>
            {/* <Link className="Sidebar_Link" href="/Dashboard"><PiOfficeChairFill size={20}/><span className="Link-Text"> Dashboard</span></Link> 
            <Link className="Sidebar_Link" href="/AptGet"><FaBuilding size={20}/><span className="Link-Text"> Apartments</span></Link> 
            <Link className="Sidebar_Link" href="/RenterGet"><IoPeople size={20}/><span className="Link-Text"> Renters</span></Link> 
            <Link className="Sidebar_Link" href="/AggRentGet"><MdContactPage size={20}/><span className="Link-Text"> Agreement</span></Link>    
            <Link className="Sidebar_Link" href="/RentGet"><FaRegMoneyBillAlt size={20}/><span className="Link-Text"> Rents</span></Link> 
            <Link className="Sidebar_Link" href="/BankStatementGet"><MdSpeakerNotes size={20}/><span className="Link-Text"> Statement</span></Link>     */}

            <Link className={"Sidebar_Link " + btnClass("/Dashboard")} href="/Dashboard"><PiOfficeChairFill size={20}/><span className="Link-Text"> Dashboard</span></Link>
            <Link className={"Sidebar_Link " + btnClass("/AptGet")} href="/AptGet"><FaBuilding size={20}/><span className="Link-Text">Properties</span></Link>
            <Link className={"Sidebar_Link " + btnClass("/RenterGet")} href="/RenterGet"><IoPeople size={20}/><span className="Link-Text"> Renters</span></Link>
            <Link className={"Sidebar_Link " + btnClass("/AggRentGet")} href="/AggRentGet"><MdContactPage size={20}/><span className="Link-Text"> Agreement</span></Link>
            <Link className={"Sidebar_Link " + btnClass("/RentGet")} href="/RentGet"><FaRegMoneyBillAlt size={20}/><span className="Link-Text"> Rents</span></Link>
            <Link className={"Sidebar_Link " + btnClass("/BankStatementGet")} href="/BankStatementGet"><MdSpeakerNotes size={20}/><span className="Link-Text"> Statement</span></Link>
      </div>

          <main className="Body">{children}</main>
        </div>
      </body>
    </html>
  );
}

