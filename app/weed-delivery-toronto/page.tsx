import type { Metadata } from "next";
import DeliveryContent from "../delivery/DeliveryContent";
import { getDeliveryCatalog } from "../lib/deliveryCatalog";
import { resolveDocumentTitle } from "../lib/storeNap";
const canonical="https://www.mainkingstoncannabis.ca/weed-delivery-toronto";
export const metadata: Metadata={title:resolveDocumentTitle("Kingston Road Weed Delivery | Main Kingston Cannabis"),description:"Explore Kingston Road and Upper Beaches weed delivery from Main Kingston Cannabis at 615 Kingston Rd. Contact the dispatcher to confirm current availability and delivery details.",alternates:{canonical}};
export default async function WeedDeliveryTorontoPage(){const products=await getDeliveryCatalog();const data={"@context":"https://schema.org","@type":"CollectionPage",name:"Main Kingston Cannabis Kingston Road Weed Delivery",url:canonical,mainEntity:{"@type":"ItemList",numberOfItems:products.length,itemListElement:products.map((p,i)=>({"@type":"ListItem",position:i+1,name:p.name}))}};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/><DeliveryContent initialProducts={products}/></>}
