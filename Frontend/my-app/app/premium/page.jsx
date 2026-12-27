"use client";

import PremiumPage from "@/components/premium/page";
import { useContext } from "react";
import { userAuthContext } from "@/context/authContext";
import NonPremiumPage from "../../components/non-premium/page";


export default function Page() {
    const { user } = useContext(userAuthContext);

  if(user?.isPremium)  return <PremiumPage />;



  return <NonPremiumPage   />;

}
