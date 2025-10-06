import { Session } from "@supabase/supabase-js";
import { PropsWithChildren, useEffect, useState, createContext, useContext } from "react";
import { supabase } from "../lib/supabase";

 type AuthData = {
   session?: Session | null;
   mounting?: boolean;
   user: any;
 };
 const AuthContext = createContext<AuthData>({
   session: null,
   mounting: true,
   user: null,
 });
 
export default function AuthProvider({children}: PropsWithChildren) {
    const [session, setSession] = useState<Session | null>(null);
    const[user, setUser] = useState(null);
    const [mounting, setMounting] = useState(true);
    
    useEffect(() => {
        const fetchSession = async () => {
            const { data: {session} } = await supabase.auth.getSession();
            setSession(session);
            if (session) {
                const {data: get, error} = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();
                
                if (error) {
                    console.log("Error fetching user data:", error);
                } else {
                    setUser(get);
                }
            }  
            setMounting(false);
        };
        fetchSession();
        supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });
    },[]);
    return <AuthContext.Provider value={{session, mounting, user}}>
        {children}
    </AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);