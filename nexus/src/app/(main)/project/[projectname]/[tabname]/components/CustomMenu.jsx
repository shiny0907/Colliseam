"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CustomDropDown from "./CustomDropDown";
import { useRouter, usePathname } from "next/navigation";
import { messageRegularUser } from "@/utils/processes/messageFunctions";
import { kickMember, banMember } from "@/utils/processes/projectFunctions";

const CustomMenu = ({ role, position = { x: 0, y: 0 }, setIsOpen, userData, loggedInUser }) => {
    const menuRef = useRef(null);
    const router = useRouter();
    const pathname = usePathname();
    const projectName = pathname.split("/")[2];
    const [adjustedPosition, setAdjustedPosition] = useState(position);

    const onClose = () => setIsOpen(false);

    const viewProfile = () => {
        router.push(`/profile/${userData.username}`);
    };

    const messageUser = async () => {
        await messageRegularUser(userData.username);
        setTimeout(() => {
            router.push(`/messages/u/${userData.username}`);
        }, 500);
    };

    const kickUser = async () => {
        await kickMember(projectName, userData.username);
    };

    const banUser = async () => {
        await banMember(projectName, userData.username);
    };

    useEffect(() => {
        if (menuRef.current) {
            const { offsetWidth: menuWidth, offsetHeight: menuHeight } = menuRef.current;
            const { innerWidth: viewportWidth, innerHeight: viewportHeight } = window;

            let newX = position.x;
            let newY = position.y;

            if (position.x + menuWidth > viewportWidth) newX = position.x - menuWidth;
            if (position.y + menuHeight > viewportHeight) newY = position.y - menuHeight;

            setAdjustedPosition({ x: newX, y: newY });
        }
    }, [position]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) onClose();
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    const renderDropdownItems = () => {
        const isOwner = role === "owner";
        const isAdmin = role === "admin";
        const isModerator = role === "moderator";
        const isMember = role === "member";
        const isLoggedInUser = userData.username === loggedInUser;
        const isNotOwnerOrAdmin = userData.role !== "owner" && userData.role !== "admin";

        const commonItems = [{ key: "profile", label: "Go to Profile", color: "white", method: viewProfile }];

        if (isLoggedInUser) {
            commonItems.push({ key: "edit_name", label: "Edit Your Name", color: "white" });
        } else if (isNotOwnerOrAdmin || (isOwner && userData.role !== "owner")) {
            if (
                isOwner ||
                (isAdmin && userData.role !== "admin" && userData.role !== "owner") || // Admin cannot edit other admins or owners
                (isModerator && userData.role !== "admin" && userData.role !== "owner") // Moderator cannot edit admins or owners
            ) {
                commonItems.push({ key: "edit_username", label: "Edit Username", color: "white" });
            }
        }

        const interactionItems = [
            { key: "message", label: "Message", color: "white", method: messageUser },
            { key: "follow", label: "Follow", color: "white" },
        ];

        const adminModeratorItems = [
            ...(userData.role === "moderator" ? [{ key: "demote", label: "Demote to Member", color: "white" }] : []),
            ...(userData.role === "member" ? [{ key: "promote_mod", label: "Promote to Mod", color: "white" }] : []),
        ];

        const ownerAdminItems = [
            ...(userData.role !== "admin" && userData.role !== "owner" ? [{ key: "promote_admin", label: "Promote to Admin", color: "white" }] : []),
            ...(userData.role === "admin" ? [{ key: "demote", label: "Demote to Mod", color: "white" }] : []),
        ];

        const actionItems = [
            ...(!isLoggedInUser && (isNotOwnerOrAdmin || (isOwner && userData.role === "admin"))
                ? [{ key: "kick", label: "Kick", color: "red", method: kickUser }]
                : []),
            ...(!isLoggedInUser && (isNotOwnerOrAdmin || (isOwner && userData.role === "admin"))
                ? [{ key: "ban", label: "Ban", color: "red", method: banUser }]
                : []),
        ];

        const reportItem = !isLoggedInUser ? [{ key: "report", label: "Report", color: "red" }] : [];

        const items = [
            ...commonItems,
            ...(!isLoggedInUser ? interactionItems : []),
            ...(isOwner || isAdmin ? adminModeratorItems : []),
            ...(isOwner ? ownerAdminItems : []),
            ...(isOwner || isAdmin || isModerator ? actionItems : []),
            ...reportItem,
        ];

        return items.map((item) => <CustomDropDown key={item.key} item={item} method={item.method} onClose={onClose} />);
    };

    return (
        <AnimatePresence>
            <motion.div
                ref={menuRef}
                style={{
                    position: "fixed",
                    left: adjustedPosition.x,
                    top: adjustedPosition.y,
                    zIndex: 1000,
                    transformOrigin: "top left",
                }}
                className="w-max rounded-[15px] border border-blackLight bg-black shadow-lg"
                initial={{ scale: 1, opacity: 0, y: -8 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 1, opacity: 0, y: -8 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
            >
                <div className="py-1">{renderDropdownItems()}</div>
            </motion.div>
        </AnimatePresence>
    );
};

export default CustomMenu;
