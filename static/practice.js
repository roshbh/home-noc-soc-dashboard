"use strict";
/*
 * Practice Lab — basic & advanced practice for Routing & Switching,
 * IP Addressing, DNS/DHCP, Security+, CCNA, NOC and SOC roles.
 *
 * Isolation guarantee: this file makes NO network calls, sends NO packets,
 * and changes nothing on the real network or the live dashboard.
 * Every simulation is a virtual scenario solved in the browser.
 * Progress is stored in localStorage only.
 */
(function () {
  const TRACKS = {
    "routing-switching": "Routing & Switching",
    "ip-addressing": "IP Addressing & Subnetting",
    "dns-dhcp": "DNS & DHCP",
    "security-plus": "Security+",
    "ccna": "CCNA",
    "noc": "NOC Operations",
    "soc": "SOC Operations"
  };

  // a = index of the correct choice (choices are shuffled when shown)
  const QUESTIONS = [
    /* ---------- Routing & Switching: Basic ---------- */
    {t:"routing-switching",l:"basic",q:"A switch forwards frames primarily using which address?",
     c:["MAC address","IP address","Port number","DNS name"],a:0,
     e:"Switches work at Layer 2 and forward by destination MAC address, learned into the MAC address table."},
    {t:"routing-switching",l:"basic",q:"What is the main job of a router?",
     c:["Forward packets between different networks","Assign IP addresses to phones","Encrypt Wi-Fi traffic","Resolve domain names"],a:0,
     e:"Routers work at Layer 3, forwarding packets between networks using a routing table."},
    {t:"routing-switching",l:"basic",q:"A PC wants to reach a server on another subnet. Where does it send the frame first?",
     c:["To its default gateway's MAC address","Directly to the server's MAC address","To the DNS server's MAC address","As a broadcast to all routers"],a:0,
     e:"Off-subnet traffic goes to the default gateway. The frame's destination MAC is the gateway; the packet's destination IP stays the server."},
    {t:"routing-switching",l:"basic",q:"Which device separates broadcast domains by default?",
     c:["Router","Hub","Unmanaged switch","Repeater"],a:0,
     e:"Each router interface is its own broadcast domain. Switches separate collision domains, not broadcast domains (unless VLANs are used)."},
    {t:"routing-switching",l:"basic",q:"What does a switch do with a frame whose destination MAC is not in its table?",
     c:["Floods it out all ports except the incoming one","Drops it","Sends it to the router","Returns it to the sender"],a:0,
     e:"Unknown unicast is flooded within the VLAN. When the destination replies, the switch learns its MAC."},

    /* ---------- Routing & Switching: Advanced ---------- */
    {t:"routing-switching",l:"advanced",q:"Routing table has 10.0.0.0/8, 10.1.0.0/16 and 10.1.2.0/24. A packet to 10.1.2.50 uses which route?",
     c:["10.1.2.0/24 — longest prefix match","10.0.0.0/8 — lowest metric","10.1.0.0/16 — first learned","The default route"],a:0,
     e:"Routers always choose the longest (most specific) matching prefix before comparing administrative distance or metric."},
    {t:"routing-switching",l:"advanced",q:"Two routes to the same prefix: OSPF (AD 110) and a static route (AD 1). Which is installed?",
     c:["The static route — lower administrative distance wins","OSPF — dynamic beats static","Both, for load balancing","Neither until one fails"],a:0,
     e:"For the same prefix, lower administrative distance is more trusted. Static (1) beats OSPF (110). A floating static uses a higher AD as backup."},
    {t:"routing-switching",l:"advanced",q:"In STP, which port state forwards traffic and learns MAC addresses?",
     c:["Forwarding","Blocking","Listening","Disabled"],a:0,
     e:"Forwarding ports pass traffic and learn MACs. Blocking ports only listen for BPDUs, preventing loops."},
    {t:"routing-switching",l:"advanced",q:"A trunk link carries VLANs 10 and 20. A frame for VLAN 10 arrives untagged from an access port. What does the switch do?",
     c:["Tags it with 802.1Q VLAN 10 before sending on the trunk","Drops it — trunks reject untagged frames","Sends it to VLAN 20","Converts it to a routed packet"],a:0,
     e:"Access ports belong to one VLAN; the switch adds an 802.1Q tag on the trunk so the far switch knows the VLAN (except the native VLAN)."},
    {t:"routing-switching",l:"advanced",q:"OSPF neighbors are stuck in EXSTART/EXCHANGE. A common cause is:",
     c:["MTU mismatch between the interfaces","Different hello timers only","Same router ID on both routers is required","Area 0 is missing a DR"],a:0,
     e:"EXSTART/EXCHANGE stalls often mean an MTU mismatch. Duplicate router IDs and mismatched timers usually stop neighbors even earlier."},

    /* ---------- IP Addressing: Basic ---------- */
    {t:"ip-addressing",l:"basic",q:"Which of these is a private IPv4 address?",
     c:["172.16.5.4","172.32.5.4","8.8.8.8","192.169.1.1"],a:0,
     e:"Private ranges: 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31), 192.168.0.0/16. 172.32.x.x is public — a classic exam trap."},
    {t:"ip-addressing",l:"basic",q:"A PC shows IP 169.254.44.10. What happened?",
     c:["DHCP failed; it self-assigned an APIPA address","It is on a public network","The gateway gave it a reserved address","IPv6 replaced IPv4"],a:0,
     e:"169.254.0.0/16 is APIPA/link-local, used when no DHCP server answers. Check cable/Wi-Fi, then renew the lease."},
    {t:"ip-addressing",l:"basic",q:"How many usable host addresses are in a /24 subnet?",
     c:["254","256","255","128"],a:0,
     e:"2^8 − 2 = 254. Subtract the network address and the broadcast address."},
    {t:"ip-addressing",l:"basic",q:"What is the default subnet mask for a Class C address /24?",
     c:["255.255.255.0","255.255.0.0","255.0.0.0","255.255.255.255"],a:0,
     e:"/24 means 24 network bits: 255.255.255.0, leaving 8 host bits."},
    {t:"ip-addressing",l:"basic",q:"Which address is the broadcast address of 192.168.1.0/24?",
     c:["192.168.1.255","192.168.1.0","192.168.1.1","192.168.255.255"],a:0,
     e:"Broadcast = all host bits set to 1: 192.168.1.255. The .0 address identifies the network itself."},

    /* ---------- IP Addressing: Advanced ---------- */
    {t:"ip-addressing",l:"advanced",q:"Host 10.20.30.40/26 — what is its network address?",
     c:["10.20.30.0","10.20.30.32","10.20.30.64","10.20.30.40"],a:0,
     e:"/26 block size is 64. Subnets: .0, .64, .128, .192. 40 falls in .0–.63, so the network is 10.20.30.0, broadcast .63."},
    {t:"ip-addressing",l:"advanced",q:"You need at least 500 usable hosts per subnet. Smallest prefix that works?",
     c:["/23 (510 usable)","/24 (254 usable)","/22 (1022 usable)","/25 (126 usable)"],a:0,
     e:"/23 gives 2^9 − 2 = 510 usable hosts — the smallest subnet that fits 500."},
    {t:"ip-addressing",l:"advanced",q:"Which wildcard mask matches a /27 network in an ACL?",
     c:["0.0.0.31","0.0.0.32","255.255.255.224","0.0.0.15"],a:0,
     e:"Wildcard = 255.255.255.255 minus the subnet mask. /27 mask is .224, so wildcard is .31 (block size 32 minus 1)."},
    {t:"ip-addressing",l:"advanced",q:"Two hosts: 192.168.1.100/25 and 192.168.1.200/25. Can they talk directly without a router?",
     c:["No — they are in different /25 subnets (.0 and .128)","Yes — same /24 network","Yes — same broadcast domain always","No — /25 hosts can never talk"],a:0,
     e:"/25 splits the /24 into .0–.127 and .128–.255. .100 and .200 are in different subnets, so traffic must go via a gateway."},
    {t:"ip-addressing",l:"advanced",q:"What does NAT overload (PAT) use to let many private hosts share one public IP?",
     c:["Unique source port numbers per session","A separate public IP per host","MAC address translation only","IPv6 tunneling"],a:0,
     e:"PAT tracks each session by a unique source port on the single public IP, so replies can be mapped back to the right inside host."},

    /* ---------- DNS & DHCP: Basic ---------- */
    {t:"dns-dhcp",l:"basic",q:"DNS primarily uses which port?",
     c:["53 (UDP, and TCP for large responses/zone transfers)","67","80","443"],a:0,
     e:"DNS = port 53. DHCP uses 67 (server) and 68 (client)."},
    {t:"dns-dhcp",l:"basic",q:"What is the correct DHCP sequence (DORA)?",
     c:["Discover → Offer → Request → Acknowledge","Discover → Request → Offer → Acknowledge","Offer → Discover → Acknowledge → Request","Request → Offer → Discover → Acknowledge"],a:0,
     e:"Client broadcasts Discover, server Offers an address, client Requests it, server Acknowledges with the lease."},
    {t:"dns-dhcp",l:"basic",q:"Which DNS record maps a hostname to an IPv4 address?",
     c:["A record","AAAA record","MX record","CNAME record"],a:0,
     e:"A = IPv4, AAAA = IPv6, MX = mail servers, CNAME = alias to another name."},
    {t:"dns-dhcp",l:"basic",q:"Ping 8.8.8.8 works but ping google.com fails. Most likely problem?",
     c:["DNS resolution","Default gateway down","Bad network cable","ISP outage"],a:0,
     e:"IP connectivity works; name resolution fails. Check DNS server settings — a classic NOC diagnosis."},
    {t:"dns-dhcp",l:"basic",q:"Besides an IP address, DHCP typically provides:",
     c:["Subnet mask, default gateway, and DNS servers","Only a MAC address","A public IP for every device","Wi-Fi password"],a:0,
     e:"DHCP options deliver mask, gateway, DNS, domain name, lease time, and more."},

    /* ---------- DNS & DHCP: Advanced ---------- */
    {t:"dns-dhcp",l:"advanced",q:"A client on VLAN 20 cannot get DHCP from a server on VLAN 10. What feature fixes this?",
     c:["DHCP relay (ip helper-address) on the VLAN 20 gateway","A bigger DHCP scope","DNS forwarding","Port security"],a:0,
     e:"DHCP Discover is a broadcast and routers don't forward broadcasts. A relay agent unicasts it to the server, adding gateway info (giaddr)."},
    {t:"dns-dhcp",l:"advanced",q:"Users report a website still goes to the old server hours after a DNS change. Likely cause?",
     c:["Cached records — the old TTL has not expired","DHCP lease too long","STP reconvergence","NAT table full"],a:0,
     e:"Resolvers and clients cache DNS until the TTL expires. Lower the TTL before planned changes."},
    {t:"dns-dhcp",l:"advanced",q:"A rogue DHCP server is handing out wrong gateways. Best switch defense?",
     c:["DHCP snooping — trust only the real server's port","BPDU guard","802.1Q tagging","Jumbo frames"],a:0,
     e:"DHCP snooping drops server messages (Offer/ACK) from untrusted ports, blocking rogue DHCP servers."},
    {t:"dns-dhcp",l:"advanced",q:"Which record lets other servers verify that an email sender is authorized (anti-spoofing)?",
     c:["SPF (a TXT record listing authorized senders)","A record","PTR record only","SRV record"],a:0,
     e:"SPF lists authorized sending hosts in a TXT record; DKIM signs mail and DMARC sets policy. Together they fight spoofing."},
    {t:"dns-dhcp",l:"advanced",q:"A DHCP client at 50% of its lease time first tries to renew by:",
     c:["Unicasting a Request to the original DHCP server (T1)","Broadcasting a new Discover immediately","Releasing its address","Asking the DNS server"],a:0,
     e:"At T1 (50% of lease) the client unicasts a renewal Request. At T2 (87.5%) it broadcasts to any server."},

    /* ---------- Security+: Basic ---------- */
    {t:"security-plus",l:"basic",q:"Which is an example of multi-factor authentication (MFA)?",
     c:["Password + authenticator app code","Password + security question","Two different passwords","Username + password"],a:0,
     e:"MFA combines different factor types: something you know (password) + something you have (authenticator/phone)."},
    {t:"security-plus",l:"basic",q:"A phishing email creates urgency and asks you to click and log in. Best first action?",
     c:["Don't click; report it to IT/security","Reply asking if it is real","Click but don't type anything","Forward it to coworkers to warn them"],a:0,
     e:"Report phishing through the proper channel so security can hunt for other recipients and block the sender."},
    {t:"security-plus",l:"basic",q:"Which Wi-Fi security is strongest for a home/small office today?",
     c:["WPA3 (or WPA2-AES if WPA3 is unavailable)","WEP","WPA-TKIP","Open network with a hidden SSID"],a:0,
     e:"WPA3 > WPA2-AES > WPA-TKIP > WEP (broken). Hiding the SSID is not real security."},
    {t:"security-plus",l:"basic",q:"The principle of least privilege means:",
     c:["Users get only the access needed for their job","Everyone is an admin for convenience","Passwords never expire","Firewalls allow all outbound traffic"],a:0,
     e:"Least privilege limits damage from mistakes and compromised accounts."},
    {t:"security-plus",l:"basic",q:"Ransomware has encrypted a workstation. First containment step?",
     c:["Disconnect it from the network","Pay the ransom quickly","Reboot it repeatedly","Plug in a backup drive to check files"],a:0,
     e:"Isolate first to stop spread, then follow incident response: preserve evidence, eradicate, recover from clean backups."},

    /* ---------- Security+: Advanced ---------- */
    {t:"security-plus",l:"advanced",q:"Logs show 500 failed logins for many different usernames from one IP, few attempts each. This is likely:",
     c:["Password spraying","Credential stuffing with one account","A DDoS","Port scanning"],a:0,
     e:"Password spraying tries common passwords across many accounts to avoid lockouts. Defend with MFA, lockout/smart policies, and alerting."},
    {t:"security-plus",l:"advanced",q:"An attacker on the LAN answers ARP requests claiming to be the gateway. This is:",
     c:["ARP poisoning / on-path (MITM) attack","DNS tunneling","SQL injection","Privilege escalation"],a:0,
     e:"ARP poisoning redirects traffic through the attacker. Dynamic ARP Inspection (with DHCP snooping) mitigates it on switches."},
    {t:"security-plus",l:"advanced",q:"Which control best detects data exfiltration over DNS?",
     c:["Monitoring DNS query volume/length and blocking unknown resolvers","Antivirus signature updates only","Stronger Wi-Fi password","Disabling STP"],a:0,
     e:"DNS tunneling hides data in long, frequent queries to attacker domains. Force approved resolvers and alert on anomalies."},
    {t:"security-plus",l:"advanced",q:"Zero Trust architecture is best described as:",
     c:["Never trust by location; verify identity and device for every access","Trust everything inside the firewall","No passwords anywhere","One big VPN for all users"],a:0,
     e:"Zero Trust assumes breach: authenticate and authorize every request based on identity, device health, and context."},
    {t:"security-plus",l:"advanced",q:"A hash of a file matches the vendor's published SHA-256. This proves:",
     c:["Integrity — the file was not altered","Confidentiality — the file is encrypted","Availability — the file is backed up","The sender's identity by itself"],a:0,
     e:"Hashing verifies integrity. Signatures (hash + private key) add authenticity/non-repudiation."},

    /* ---------- CCNA: Basic ---------- */
    {t:"ccna",l:"basic",q:"Which Cisco command shows the routing table?",
     c:["show ip route","show vlan brief","show mac address-table","show running-config"],a:0,
     e:"show ip route displays learned routes, sources (C, S, O, D), metrics, and next hops."},
    {t:"ccna",l:"basic",q:"What does 'show mac address-table' help you find?",
     c:["Which switch port a device's MAC address is on","The router's public IP","DNS server settings","Wi-Fi channel usage"],a:0,
     e:"It maps MAC → VLAN → port, essential for tracing a device or finding loops/rogue devices."},
    {t:"ccna",l:"basic",q:"An interface shows 'administratively down'. What command brings it up?",
     c:["no shutdown","interface up","enable port","spanning-tree portfast"],a:0,
     e:"Cisco interfaces are shut down by default on routers; 'no shutdown' enables them."},
    {t:"ccna",l:"basic",q:"Which IPv6 address type is like a private IPv4 address for local links and always present?",
     c:["Link-local (fe80::/10)","Global unicast","Multicast ff02::1 only","Loopback ::1"],a:0,
     e:"Every IPv6 interface has a link-local fe80:: address, used for neighbor discovery and routing protocols."},
    {t:"ccna",l:"basic",q:"SSH is preferred over Telnet because SSH:",
     c:["Encrypts the session (port 22); Telnet is cleartext (port 23)","Is faster","Uses UDP","Needs no password"],a:0,
     e:"Telnet sends credentials in cleartext. SSH encrypts management traffic — always use SSH."},

    /* ---------- CCNA: Advanced ---------- */
    {t:"ccna",l:"advanced",q:"OSPF cost is based on:",
     c:["Reference bandwidth divided by interface bandwidth","Hop count","Delay and load by default","Administrative distance"],a:0,
     e:"OSPF cost = reference BW / interface BW. EIGRP uses bandwidth+delay; RIP uses hop count."},
    {t:"ccna",l:"advanced",q:"A standard ACL applied inbound on a router interface filters based on:",
     c:["Source IP address only","Destination port","MAC address","URL"],a:0,
     e:"Standard ACLs match source IP only and go near the destination. Extended ACLs match source, destination, protocol, and ports, and go near the source."},
    {t:"ccna",l:"advanced",q:"EtherChannel bundles multiple links mainly to provide:",
     c:["More bandwidth and redundancy between switches","Encryption","NAT","Wireless roaming"],a:0,
     e:"EtherChannel (LACP/PAgP) aggregates links into one logical link for bandwidth and failover, and STP treats it as one port."},
    {t:"ccna",l:"advanced",q:"HSRP provides:",
     c:["A virtual gateway IP shared by routers for first-hop redundancy","Load balancing across ISPs","DHCP failover only","VLAN trunking"],a:0,
     e:"HSRP/VRRP/GLBP give hosts one virtual default-gateway IP; if the active router fails, the standby takes over."},
    {t:"ccna",l:"advanced",q:"In automation, a REST API call using GET is used to:",
     c:["Retrieve data without changing it","Delete configuration","Push a new config","Reboot the device"],a:0,
     e:"REST verbs: GET = read, POST = create, PUT/PATCH = update, DELETE = remove. Data is often JSON."},

    /* ---------- NOC: Basic ---------- */
    {t:"noc",l:"basic",q:"A monitoring alert says a core switch is unreachable. First checks?",
     c:["Is it one device or many? Check power/site status and recent changes","Immediately replace the switch","Ignore it until users call","Reboot every switch"],a:0,
     e:"NOC triage: scope (one vs many), power/environment, and recent changes — before touching hardware."},
    {t:"noc",l:"basic",q:"What does an SLA usually define?",
     c:["Expected service levels like uptime and response time","The Wi-Fi password policy","Cable color standards","Employee dress code"],a:0,
     e:"Service Level Agreements set targets (e.g. 99.9% uptime, 1-hour response) and often penalties."},
    {t:"noc",l:"basic",q:"Latency to a branch jumped from 20 ms to 180 ms but nothing is down. This is:",
     c:["Degraded performance — investigate congestion/path changes","Normal, ignore forever","A DNS problem by definition","Proof of hacking"],a:0,
     e:"Degradation matters: check utilization, QoS, routing changes, and ISP path with traceroute/history charts."},
    {t:"noc",l:"basic",q:"Why document every incident in a ticket?",
     c:["Tracking, handover between shifts, and trend analysis","To slow down resolution","Only for billing","It is optional if you fixed it"],a:0,
     e:"Tickets create the record: timeline, actions, root cause — vital for shift handover and problem management."},
    {t:"noc",l:"basic",q:"A link shows many CRC/input errors and flapping. Likely layer?",
     c:["Layer 1 — cable, connector, SFP, or duplex mismatch","Layer 7 — application bug","DNS","User password"],a:0,
     e:"CRC errors and flaps point to physical issues: bad cable/SFP, dirty fiber, or speed/duplex mismatch."},

    /* ---------- NOC: Advanced ---------- */
    {t:"noc",l:"advanced",q:"BGP session to the ISP keeps flapping every few minutes. Best evidence to collect first?",
     c:["Interface error/flap logs, BGP notifications, and circuit status from the ISP","User screenshots","Wi-Fi survey","Password audit"],a:0,
     e:"Correlate physical-layer events with BGP state changes; give the ISP timestamps, circuit ID, and error counters."},
    {t:"noc",l:"advanced",q:"After a change window, one VLAN lost connectivity. Fastest safe rollback approach?",
     c:["Restore the pre-change config backup for the affected device and verify","Rebuild the whole network","Wait a day to see if it recovers","Disable monitoring alerts"],a:0,
     e:"Change management requires a rollback plan and config backups. Restore, verify service, then investigate offline."},
    {t:"noc",l:"advanced",q:"Interface utilization is 95% with output drops during backups. Best mitigation?",
     c:["QoS/schedule backups off-hours and consider bandwidth upgrade","Disable SNMP","Increase MTU everywhere blindly","Turn off the firewall"],a:0,
     e:"Output drops = congestion. Shape/prioritize with QoS, move bulk jobs off-peak, and plan capacity."},
    {t:"noc",l:"advanced",q:"Monitoring shows packet loss only to one cloud region; other regions fine. Likely fault domain?",
     c:["Path/provider toward that region, not your LAN","Your core switch","Every user's PC","DNS root servers"],a:0,
     e:"Isolate by scope: one destination affected suggests upstream path/peering, proven with traceroute and looking-glass checks."},
    {t:"noc",l:"advanced",q:"What is the main purpose of a post-incident review (PIR)?",
     c:["Find root cause and preventive actions without blame","Punish the engineer on shift","Close tickets faster","Replace monitoring"],a:0,
     e:"Blameless PIRs turn outages into improvements: detection gaps, runbooks, redundancy, and change controls."},

    /* ---------- SOC: Basic ---------- */
    {t:"soc",l:"basic",q:"What is a SIEM used for in a SOC?",
     c:["Collecting and correlating security logs to detect threats","Assigning IP addresses","Backing up laptops","Designing websites"],a:0,
     e:"SIEM = Security Information and Event Management: central log collection, correlation, and alerting."},
    {t:"soc",l:"basic",q:"An alert fires for malware on one workstation, AV quarantined it. Analyst should:",
     c:["Verify quarantine, check for other hosts/processes, and document","Ignore it — AV handled everything","Delete the logs","Reimage every PC in the company"],a:0,
     e:"Confirm containment, scope the incident (other hosts, persistence, C2), then close with evidence."},
    {t:"soc",l:"basic",q:"A 'false positive' alert means:",
     c:["Benign activity was flagged as malicious","A real attack was missed","The SIEM is offline","The user clicked phishing"],a:0,
     e:"False positives waste time; false negatives miss attacks. Tuning rules balances both."},
    {t:"soc",l:"basic",q:"Which log source best shows who logged in and when on Windows?",
     c:["Security event log (e.g. 4624 success / 4625 failure)","Printer log","DHCP scope options","Browser history only"],a:0,
     e:"Windows Security events 4624/4625 record logon success/failure — core SOC evidence."},
    {t:"soc",l:"basic",q:"Indicators of Compromise (IOCs) include:",
     c:["Malicious IPs, domains, file hashes","Employee birthdays","Office floor plans","Printer toner levels"],a:0,
     e:"IOCs are artifacts of an attack used to hunt across the environment."},

    /* ---------- SOC: Advanced ---------- */
    {t:"soc",l:"advanced",q:"EDR shows powershell.exe spawned by WINWORD.EXE downloading a payload. This pattern suggests:",
     c:["Malicious macro / initial access via document","Normal Office update","Backup job","Printer driver install"],a:0,
     e:"Office spawning PowerShell with network download is a classic macro-malware chain. Isolate host, hunt for the document/hash."},
    {t:"soc",l:"advanced",q:"Beaconing to the same external IP every 60 seconds with small payloads suggests:",
     c:["Command-and-control (C2) communication","Normal DNS","Windows Update","Video streaming"],a:0,
     e:"Regular-interval small connections = C2 beaconing. Block the destination, isolate, and hunt for the implant."},
    {t:"soc",l:"advanced",q:"An account logs in from two countries 30 minutes apart. This 'impossible travel' alert should trigger:",
     c:["Account investigation: force password reset/MFA review and check sessions","Nothing — travel is fast now","Delete the account immediately without checking","Disable the SIEM rule"],a:0,
     e:"Impossible travel often means stolen credentials/session. Verify with the user, revoke sessions, reset credentials."},
    {t:"soc",l:"advanced",q:"In the MITRE ATT&CK framework, 'Persistence' techniques are used to:",
     c:["Maintain access across reboots/logoffs (e.g. scheduled tasks, Run keys)","Encrypt traffic","Scan ports","Exfiltrate data only"],a:0,
     e:"Persistence keeps the attacker in: Run keys, services, scheduled tasks, new accounts. Hunt these during eradication."},
    {t:"soc",l:"advanced",q:"Before wiping a compromised server, the SOC should first:",
     c:["Preserve evidence (image/logs/memory as required) and confirm scope","Wipe immediately to save time","Post details publicly","Turn off all logging"],a:0,
     e:"Preservation supports root-cause, legal, and insurance needs. Contain first, preserve, then eradicate/recover."}
  ];

  /* ---------- Virtual simulations (browser-only, no real traffic) ---------- */
  const SIMS = [
    {id:"route-basic",track:"routing-switching",level:"basic",title:"Packet Path: PC to Server",
     topology:"PC-A 192.168.1.10/24 ── SW1 ── R1 (192.168.1.1) ── R2 ── Server 10.0.5.20/24\nPC-A gateway: 192.168.1.1 · DNS: 192.168.1.1",
     steps:[
       {prompt:"PC-A pings 10.0.5.20. Is the destination on PC-A's subnet?",
        evidence:["PC-A: 192.168.1.10/24","Destination: 10.0.5.20"],
        choices:["No — different subnet, send to gateway","Yes — same subnet, send directly","Only if DNS resolves it"],
        a:0,explain:"192.168.1.0/24 ≠ 10.0.5.0/24, so PC-A forwards to its default gateway R1."},
       {prompt:"What destination MAC does PC-A put on the first frame?",
        evidence:["Gateway 192.168.1.1 is R1","Server is two routers away"],
        choices:["R1's MAC address","The server's MAC address","Broadcast FF:FF:FF:FF:FF:FF"],
        a:0,explain:"MAC addresses are local-hop only. Frame goes to R1; IP destination remains 10.0.5.20 end-to-end."},
       {prompt:"R1 has routes: 10.0.0.0/8 via R2 and 0.0.0.0/0 via ISP. Which does R1 use?",
        evidence:["Packet destination 10.0.5.20"],
        choices:["10.0.0.0/8 via R2 — longest prefix match","Default route via ISP","It drops the packet"],
        a:0,explain:"Longest prefix match wins over the default route."}]},
    {id:"switch-adv",track:"routing-switching",level:"advanced",title:"Switching: MAC Table, VLANs & STP",
     topology:"SW1 ──trunk (VLAN 10,20)── SW2\nPC1 VLAN10 on SW1 · PC2 VLAN10 on SW2 · Printer VLAN20 on SW2\nExtra cable SW1–SW2 creates a loop; STP blocks one port.",
     steps:[
       {prompt:"PC1 sends its first frame to PC2. SW1 has never seen PC2's MAC. What happens?",
        evidence:["MAC table: PC1 learned on its port","PC2 unknown"],
        choices:["Flood within VLAN 10 only","Flood to all VLANs","Drop the frame"],
        a:0,explain:"Unknown unicast floods, but only inside the same VLAN — VLAN 20 never sees it."},
       {prompt:"Why is one SW1–SW2 link blocked by STP?",
        evidence:["Two parallel paths between switches","Broadcasts would loop forever"],
        choices:["To prevent a Layer 2 loop / broadcast storm","To save electricity","Because trunks cannot be redundant"],
        a:0,explain:"STP blocks redundant ports; if the active link fails, the blocked port transitions to forwarding."},
       {prompt:"PC1 (VLAN 10) cannot reach the printer (VLAN 20) by IP. What is required?",
        evidence:["Different VLANs = different subnets/broadcast domains"],
        choices:["Inter-VLAN routing (router or Layer 3 switch SVIs)","A longer cable","Same MAC address on both"],
        a:0,explain:"VLANs isolate traffic. Routing between them needs a router-on-a-stick or SVIs on a Layer 3 switch."}]},
    {id:"ip-basic",track:"ip-addressing",level:"basic",title:"IP Troubleshooting: The 169.254 PC",
     topology:"Laptop ──Wi-Fi── Home Router 192.168.1.1 (DHCP on)\nLaptop IP: 169.254.44.10 · Mask 255.255.0.0 · Gateway: blank",
     steps:[
       {prompt:"What does the 169.254 address tell you?",
        evidence:["No gateway","Other devices work fine"],
        choices:["DHCP failed; laptop self-assigned APIPA","Laptop has a public IP","Router gave a reservation"],
        a:0,explain:"APIPA = no DHCP answer. The problem is local to this laptop's connection or DHCP reachability."},
       {prompt:"Best first fixes to try?",
        evidence:["Wi-Fi shows connected","Router DHCP works for phones"],
        choices:["Forget/rejoin Wi-Fi, then renew lease (ipconfig /release, /renew)","Replace the router","Change DNS to 8.8.8.8 only"],
        a:0,explain:"Rejoin and renew. DNS changes cannot fix a missing IP/gateway."},
       {prompt:"After renewing, laptop gets 192.168.1.55/24, gateway 192.168.1.1. Websites by name still fail, ping 8.8.8.8 works. Now what?",
        evidence:["IP connectivity OK","Name resolution fails"],
        choices:["DNS problem — check DNS server setting","Gateway problem","Cable problem"],
        a:0,explain:"Classic split: IP works, names fail = DNS."}]},
    {id:"dns-dhcp-adv",track:"dns-dhcp",level:"advanced",title:"DNS/DHCP Outage in a Branch Office",
     topology:"Branch VLANs 10/20/30 ── Router (relay) ── HQ DHCP/DNS server 10.1.1.5\nNew PCs on VLAN 20 get APIPA. VLAN 10 PCs work. Existing leases still valid.",
     steps:[
       {prompt:"Only new VLAN 20 clients fail. Most likely cause?",
        evidence:["VLAN 10 DHCP works","Existing VLAN 20 leases still work"],
        choices:["DHCP relay/helper missing or broken for VLAN 20","HQ server is completely down","DNS TTL expired"],
        a:0,explain:"Scope is one VLAN + new clients only → relay for that VLAN, or its scope is exhausted/missing."},
       {prompt:"You check the VLAN 20 scope: 0 free addresses, many expired leases from guests. Fix?",
        evidence:["Scope full","Guest devices churn daily"],
        choices:["Shorten lease time and/or expand scope; clear stale leases","Disable DHCP snooping","Change every PC to static IPs"],
        a:0,explain:"Scope exhaustion is common with long leases + guest churn. Shorten leases for guest/VLAN scopes."},
       {prompt:"DHCP fixed. Now users reach HQ servers by IP but not by name; internet names work. Suspect?",
        evidence:["Public DNS resolves","Internal names fail"],
        choices:["Internal DNS zone / conditional forwarding to HQ DNS","Default gateway","STP loop"],
        a:0,explain:"Split DNS: internal names need the internal DNS server or conditional forwarders."}]},
    {id:"sec-basic",track:"security-plus",level:"basic",title:"Security+: Phishing & Ransomware Drill",
     topology:"User email: 'URGENT: verify your payroll login NOW' → look-alike site\n10 minutes later: files on the PC start encrypting, ransom note appears.",
     steps:[
       {prompt:"The user clicked and entered their password. Immediate account action?",
        evidence:["Credentials submitted to fake site","MFA is enabled"],
        choices:["Reset password, revoke sessions, review MFA/sign-in logs","Wait to see if anything happens","Only warn the user"],
        a:0,explain:"Assume credential theft: reset, revoke tokens/sessions, check sign-ins, confirm MFA methods are unchanged."},
       {prompt:"Files are encrypting. First containment step for the PC?",
        evidence:["Encryption in progress","PC is on the office LAN with file shares"],
        choices:["Disconnect from network immediately","Plug in the backup drive","Pay the ransom"],
        a:0,explain:"Isolate to protect shares and other hosts, then preserve evidence and start IR."},
       {prompt:"Recovery should come from:",
        evidence:["Backups exist, one copy is offline/immutable"],
        choices:["Clean, tested backups after eradication","The encrypted files themselves","A decryption tool from the attacker"],
        a:0,explain:"Eradicate first, then restore from known-clean backups. Offline/immutable copies survive ransomware."}]},
    {id:"ccna-adv",track:"ccna",level:"advanced",title:"CCNA: OSPF Neighbor Down",
     topology:"R1 Gi0/0 10.0.12.1/30 ────── R2 Gi0/0 10.0.12.2/30\nBoth in OSPF area 0. 'show ip ospf neighbor' on R1: empty.\nPing 10.0.12.2 from R1 works.",
     steps:[
       {prompt:"Ping works but no OSPF neighbor. Check first:",
        evidence:["Layer 3 reachability OK","No neighbor state at all"],
        choices:["OSPF enabled on the interface/network statement, area, and passive-interface","Replace cables","Change DNS"],
        a:0,explain:"If pings work, look at OSPF config: network statements, area match, passive interfaces, ACLs blocking multicast 224.0.0.5."},
       {prompt:"Config shows R1 hello 10/dead 40, R2 hello 5/dead 20. Result?",
        evidence:["Timers must match on a segment"],
        choices:["Neighbors will not form until timers match","OSPF adapts automatically","Only DR election is affected"],
        a:0,explain:"Hello/dead timers must match between neighbors (on broadcast/point-to-point)."},
       {prompt:"Neighbors now FULL, but R1 has no route to R2's LAN 192.168.2.0/24. Likely?",
        evidence:["Adjacency FULL","LAN interface not advertised"],
        choices:["R2 is not advertising that network into OSPF","STP is blocking","NAT is required"],
        a:0,explain:"FULL means LSDBs sync. Missing route = missing network statement/redistribution on R2, or filtering."}]},
    {id:"noc-adv",track:"noc",level:"advanced",title:"NOC: Site Down at 2 AM",
     topology:"Monitoring: Branch site — router, switch, APs all unreachable.\nHQ and other branches normal. No change window tonight. ISP circuit: unknown.",
     steps:[
       {prompt:"Everything at one site is down at once. Most likely fault domains?",
        evidence:["All devices, one site","Other sites fine"],
        choices:["Site power or WAN circuit","One user's password","DNS root failure"],
        a:0,explain:"Whole-site loss points to power or the WAN/ISP circuit. Check both in parallel."},
       {prompt:"You call the site: lights are on, router has no power light, UPS beeping. Next?",
        evidence:["Power present in building","UPS alarming, router dark"],
        choices:["Escalate facilities/electrician, check UPS and PDU, update ticket + stakeholders","Tell ISP to fix their circuit","Reboot HQ core"],
        a:0,explain:"Evidence moved the fault to local power/UPS. Escalate correctly and keep stakeholders updated."},
       {prompt:"Power restored, site up. To close the incident properly you should:",
        evidence:["Service verified with users/monitoring"],
        choices:["Document timeline/root cause and raise a problem ticket for UPS health","Delete the ticket","Skip documentation since it works"],
        a:0,explain:"Close with root cause, timeline, and preventive action — UPS battery replacement/monitoring."}]},
    {id:"soc-adv",track:"soc",level:"advanced",title:"SOC: Beaconing Workstation",
     topology:"SIEM alert: WS-1042 → 185.220.x.x:443 every 60s, ~300 bytes each, 6 hours.\nUser reports nothing unusual. AV scan: clean.",
     steps:[
       {prompt:"This pattern most strongly suggests:",
        evidence:["Regular interval","Small, uniform payloads","Unknown external IP"],
        choices:["C2 beaconing from malware","Video streaming","Windows Update","Normal web browsing"],
        a:0,explain:"Fixed-interval small connections are textbook C2 beaconing, even over HTTPS."},
       {prompt:"Correct analyst sequence?",
        evidence:["Host may be compromised","Other hosts may share the IOC"],
        choices:["Isolate host, block IOC at firewall, hunt IOC across all hosts/logs","Ignore — AV is clean","Wipe the PC immediately with no evidence capture"],
        a:0,explain:"Contain, block, and hunt for scope. AV-clean does not clear a host; preserve evidence before wiping."},
       {prompt:"Hunt finds the same domain in DNS logs of 3 more hosts. Incident severity?",
        evidence:["4 hosts total","Same C2 domain"],
        choices:["Escalate — multi-host compromise, involve IR lead","Close as false positive","Lower priority"],
        a:0,explain:"Scope grew from 1 to 4 hosts. Escalate, expand hunt (email, proxy, EDR), and coordinate eradication."}]}
  ];

  /* ---------- Engine ---------- */
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g,
    c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a,b) => a[0]-b[0]).map(p => p[1]);

  let progress;
  try { progress = JSON.parse(localStorage.getItem("noc-practice-v1")) || null; } catch (e) { progress = null; }
  if (!progress || typeof progress !== "object")
    progress = {answered:0, correct:0, streak:0, best:0, byTrack:{}};
  const saveProgress = () => { try { localStorage.setItem("noc-practice-v1", JSON.stringify(progress)); } catch (e) {} };

  function recordResult(track, ok) {
    progress.answered++;
    if (ok) { progress.correct++; progress.streak++; progress.best = Math.max(progress.best, progress.streak); }
    else progress.streak = 0;
    const t = progress.byTrack[track] || (progress.byTrack[track] = {answered:0, correct:0});
    t.answered++; if (ok) t.correct++;
    saveProgress(); renderStats();
  }
  function renderStats() {
    const acc = progress.answered ? Math.round(progress.correct / progress.answered * 100) : 0;
    $("practice-stats").innerHTML =
      `<span>Answered <strong>${progress.answered}</strong></span>` +
      `<span>Accuracy <strong>${acc}%</strong></span>` +
      `<span>Streak <strong>${progress.streak}</strong> (best ${progress.best})</span>`;
  }

  let mode = "quiz";
  const trackSel = () => $("practice-track").value;
  const levelSel = () => $("practice-level").value;
  const matches = item =>
    (trackSel() === "all" || item.t === trackSel() || item.track === trackSel()) &&
    (levelSel() === "all" || item.l === levelSel() || item.level === levelSel());
  const metaTags = (track, level) =>
    `<div class="practice-meta"><span class="practice-tag">${esc(TRACKS[track] || track)}</span>` +
    `<span class="practice-tag ${level === "advanced" ? "advanced" : ""}">${level === "advanced" ? "Advanced" : "Basic"}</span></div>`;

  /* ----- Quiz ----- */
  let quizQueue = [], quizIndex = 0, quizMissed = [], quizReviewing = false;
  function startQuiz(reviewMissed) {
    const pool = reviewMissed ? quizMissed.slice() : QUESTIONS.filter(matches);
    quizReviewing = !!reviewMissed;
    if (!reviewMissed) quizMissed = [];
    quizQueue = shuffle(pool); quizIndex = 0;
    if (!quizQueue.length) {
      $("practice-body").innerHTML = "<p class='muted'>No questions match this track/level yet. Try All tracks.</p>";
      return;
    }
    showQuestion();
  }
  function showQuestion() {
    const q = quizQueue[quizIndex];
    const order = shuffle(q.c.map((text, i) => ({text, ok: i === q.a})));
    $("practice-body").innerHTML =
      metaTags(q.t, q.l) +
      `<p class="muted">Question ${quizIndex + 1} of ${quizQueue.length}${quizReviewing ? " · reviewing missed" : ""}</p>` +
      `<p class="practice-question">${esc(q.q)}</p>` +
      `<div class="practice-choices">${order.map((c, i) =>
        `<button data-choice="${i}" data-ok="${c.ok ? 1 : 0}">${esc(c.text)}</button>`).join("")}</div>` +
      `<div class="practice-feedback" aria-live="polite"></div>`;
    $("practice-body").querySelectorAll("[data-choice]").forEach(btn =>
      btn.addEventListener("click", () => answerQuestion(q, btn)));
  }
  function answerQuestion(q, btn) {
    const ok = btn.dataset.ok === "1";
    $("practice-body").querySelectorAll("[data-choice]").forEach(b => {
      b.disabled = true;
      if (b.dataset.ok === "1") b.classList.add("correct");
      else if (b === btn) b.classList.add("wrong");
    });
    if (!ok && !quizMissed.includes(q)) quizMissed.push(q);
    recordResult(q.t, ok);
    const last = quizIndex >= quizQueue.length - 1;
    $("practice-body").querySelector(".practice-feedback").innerHTML =
      `<p><strong class="${ok ? "good" : "bad"}">${ok ? "✅ Correct." : "❌ Not quite."}</strong> ${esc(q.e)}</p>` +
      (last
        ? `<p><strong>Set complete.</strong> ${quizMissed.length
            ? `You missed ${quizMissed.length} — review them while it is fresh.`
            : "Perfect set. Try Advanced or another track."}</p>
           <div class="practice-modes">
             ${quizMissed.length ? `<button id="quiz-review">🔁 Review missed (${quizMissed.length})</button>` : ""}
             <button id="quiz-again">↻ New set</button>
           </div>`
        : `<button class="practice-next" id="quiz-next">Next question →</button>`);
    const next = $("quiz-next");
    if (next) next.addEventListener("click", () => { quizIndex++; showQuestion(); });
    const again = $("quiz-again");
    if (again) again.addEventListener("click", () => startQuiz(false));
    const review = $("quiz-review");
    if (review) review.addEventListener("click", () => startQuiz(true));
  }

  /* ----- Subnet trainer (generated, unlimited) ----- */
  const ipToInt = ip => ip.split(".").reduce((n, p) => (n << 8) + Number(p), 0) >>> 0;
  const intToIp = n => [24,16,8,0].map(s => (n >>> s) & 255).join(".");
  let subnetProblem = null;
  function newSubnetProblem() {
    const advanced = levelSel() === "advanced";
    const prefix = advanced ? 19 + Math.floor(Math.random() * 12)   // /19–/30
                            : 24 + Math.floor(Math.random() * 7);   // /24–/30
    const bases = [[192,168],[10,0],[172,16]];
    const [a,b] = bases[Math.floor(Math.random() * bases.length)];
    const ip = [a, b, Math.floor(Math.random()*254)+1, Math.floor(Math.random()*254)+1].join(".");
    const mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
    const network = (ipToInt(ip) & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    subnetProblem = {ip, prefix, mask: intToIp(mask), network: intToIp(network),
      broadcast: intToIp(broadcast), first: intToIp(network + 1),
      last: intToIp(broadcast - 1), hosts: Math.pow(2, 32 - prefix) - 2};
    const p = subnetProblem;
    $("practice-body").innerHTML =
      metaTags("ip-addressing", advanced ? "advanced" : "basic") +
      `<p class="practice-question">Host <span class="mono">${p.ip}/${p.prefix}</span> — work out its subnet:</p>
       <div class="subnet-grid">
         ${[["network","Network address"],["broadcast","Broadcast address"],
            ["first","First usable host"],["last","Last usable host"],
            ["hosts","Usable hosts (number)"],["mask","Subnet mask"]]
           .map(([k,label]) => `<label>${label}<input data-subnet="${k}" autocomplete="off"
             placeholder="${k === "hosts" ? "e.g. 254" : "e.g. 192.168.1.0"}"></label>`).join("")}
       </div>
       <div class="practice-modes">
         <button id="subnet-check">Check answers</button>
         <button id="subnet-new">↻ New problem</button>
         <button id="subnet-solution">Show worked solution</button>
       </div>
       <div class="practice-feedback" aria-live="polite"></div>`;
    $("subnet-check").addEventListener("click", checkSubnet);
    $("subnet-new").addEventListener("click", newSubnetProblem);
    $("subnet-solution").addEventListener("click", () => showSubnetSolution(false));
  }
  function subnetSteps() {
    const p = subnetProblem, block = Math.pow(2, 32 - p.prefix);
    return `/${p.prefix} → mask ${p.mask}, block size ${block} addresses. ` +
      `Network ${p.network}, broadcast ${p.broadcast}, usable ${p.first} – ${p.last} ` +
      `(${p.hosts} hosts = 2^${32 - p.prefix} − 2). ` +
      `Tip: find the block the host falls into, network is the block start, broadcast is the block end.`;
  }
  function checkSubnet() {
    const p = subnetProblem; let right = 0, total = 0;
    $("practice-body").querySelectorAll("[data-subnet]").forEach(input => {
      const expected = String(p[input.dataset.subnet]);
      const ok = input.value.trim() === expected;
      input.classList.toggle("right", ok); input.classList.toggle("wrong", !ok);
      total++; if (ok) right++;
    });
    recordResult("ip-addressing", right === total);
    $("practice-body").querySelector(".practice-feedback").innerHTML =
      `<p><strong class="${right === total ? "good" : "warn"}">${right}/${total} correct.</strong></p>` +
      (right === total ? `<p>${esc(subnetSteps())}</p>` :
        `<p class="muted">Red fields need another try — or open the worked solution.</p>`);
  }
  function showSubnetSolution() {
    const p = subnetProblem;
    $("practice-body").querySelectorAll("[data-subnet]").forEach(input => {
      input.value = p[input.dataset.subnet];
      input.classList.add("right"); input.classList.remove("wrong");
    });
    $("practice-body").querySelector(".practice-feedback").innerHTML =
      `<p><strong>Worked solution:</strong> ${esc(subnetSteps())}</p>`;
  }

  /* ----- Simulations ----- */
  let sim = null, simStep = 0, simScore = 0;
  function listSims() {
    const pool = SIMS.filter(matches);
    $("practice-body").innerHTML =
      `<p class="practice-question">Choose a virtual simulation</p>
       <p class="muted">Each is a multi-step scenario. Nothing here touches your real network.</p>
       <div class="practice-choices">${pool.length ? pool.map(s =>
         `<button data-sim="${esc(s.id)}">${esc(s.title)} — ${esc(TRACKS[s.track])} · ${s.level}</button>`).join("")
         : "<p class='muted'>No simulation for this track/level. Try All tracks.</p>"}</div>`;
    $("practice-body").querySelectorAll("[data-sim]").forEach(btn =>
      btn.addEventListener("click", () => {
        sim = SIMS.find(s => s.id === btn.dataset.sim); simStep = 0; simScore = 0; showSimStep();
      }));
  }
  function showSimStep() {
    const step = sim.steps[simStep];
    const order = shuffle(step.choices.map((text, i) => ({text, ok: i === step.a})));
    $("practice-body").innerHTML =
      metaTags(sim.track, sim.level) +
      `<p class="practice-question">${esc(sim.title)} — step ${simStep + 1} of ${sim.steps.length}</p>
       <div class="practice-topology">${esc(sim.topology)}</div>
       <p class="practice-question">${esc(step.prompt)}</p>
       <ul class="evidence">${step.evidence.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
       <div class="practice-choices">${order.map((c, i) =>
         `<button data-choice="${i}" data-ok="${c.ok ? 1 : 0}">${esc(c.text)}</button>`).join("")}</div>
       <div class="practice-feedback" aria-live="polite"></div>`;
    $("practice-body").querySelectorAll("[data-choice]").forEach(btn =>
      btn.addEventListener("click", () => answerSimStep(step, btn)));
  }
  function answerSimStep(step, btn) {
    const ok = btn.dataset.ok === "1";
    if (ok) simScore++;
    recordResult(sim.track, ok);
    $("practice-body").querySelectorAll("[data-choice]").forEach(b => {
      b.disabled = true;
      if (b.dataset.ok === "1") b.classList.add("correct");
      else if (b === btn) b.classList.add("wrong");
    });
    const last = simStep >= sim.steps.length - 1;
    $("practice-body").querySelector(".practice-feedback").innerHTML =
      `<p><strong class="${ok ? "good" : "bad"}">${ok ? "✅ Correct." : "❌ Not quite."}</strong> ${esc(step.explain)}</p>` +
      (last
        ? `<p><strong>Simulation complete: ${simScore}/${sim.steps.length}.</strong>
             ${simScore === sim.steps.length ? "Clean run — try an Advanced scenario." : "Replay it or pick another scenario."}</p>
           <div class="practice-modes"><button id="sim-replay">↻ Replay</button>
           <button id="sim-list">All simulations</button></div>`
        : `<button class="practice-next" id="sim-next">Next step →</button>`);
    const next = $("sim-next");
    if (next) next.addEventListener("click", () => { simStep++; showSimStep(); });
    const replay = $("sim-replay");
    if (replay) replay.addEventListener("click", () => { simStep = 0; simScore = 0; showSimStep(); });
    const list = $("sim-list");
    if (list) list.addEventListener("click", listSims);
  }

  /* ----- Wiring ----- */
  function renderMode() {
    if (mode === "quiz") startQuiz(false);
    else if (mode === "subnet") newSubnetProblem();
    else listSims();
  }
  document.querySelectorAll(".practice-modes [data-mode]").forEach(btn =>
    btn.addEventListener("click", () => {
      mode = btn.dataset.mode;
      document.querySelectorAll(".practice-modes [data-mode]").forEach(b =>
        b.classList.toggle("active", b === btn));
      renderMode();
    }));
  $("practice-track").addEventListener("change", renderMode);
  $("practice-level").addEventListener("change", renderMode);
  $("practice-reset").addEventListener("click", () => {
    progress = {answered:0, correct:0, streak:0, best:0, byTrack:{}};
    saveProgress(); renderStats(); renderMode();
  });

  renderStats();
  renderMode();
})();
