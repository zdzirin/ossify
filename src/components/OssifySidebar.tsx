import { Skull } from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
} from "./ui/sidebar";

function OssifySidebar({}) {
    return (
        <Sidebar>
            <SidebarHeader className="flex-row items-center">
                <Skull />
                <h1>Ossify</h1>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Recent Notes</SidebarGroupLabel>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}

export { OssifySidebar };
