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
     e:"Preservation supports root-cause, legal, and insurance needs. Contain first, preserve, then eradicate/recover."},
    /* ---------- Extra real-world scenarios: Routing & Switching ---------- */
    {t:"routing-switching",l:"basic",q:"Users on one floor say the network is 'slow but working'. The switch shows the uplink at 100 Mbps half-duplex while the other side is 1 Gbps full-duplex. Most likely cause?",
     c:["Duplex mismatch from a hard-coded speed/duplex on one side","A bad DNS server","The VLAN database is full","STP root bridge changed"],a:0,
     e:"Duplex mismatch causes late collisions, CRC errors and terrible throughput while links stay up. Set both sides to auto-negotiate (or match hard-coded settings).",
     h:"Link is UP but performance is awful and errors climb — think negotiation, not cabling.",
     m:"'Up but ugly = duplex.' One side talking while the other listens = collisions."},
    {t:"routing-switching",l:"basic",q:"A new office wants phones, PCs and cameras separated on the same physical switch. What feature creates these separate logical networks?",
     c:["VLANs","NAT","Port mirroring","Link aggregation"],a:0,
     e:"VLANs split one switch into separate broadcast domains; inter-VLAN routing (router or Layer 3 switch) controls traffic between them.",
     h:"Same hardware, separate logical LANs.",
     m:"VLAN = Virtual LAN: one switch, many neighborhoods."},
    {t:"routing-switching",l:"basic",q:"A PC can reach everything on its own subnet but nothing outside it. Its IP and mask are correct. What is most likely wrong?",
     c:["Default gateway is missing or wrong","DNS server is down","MAC address is duplicated","The switch port is in the wrong VLAN for local traffic"],a:0,
     e:"Local traffic needs no gateway; anything off-subnet must go via the default gateway. No/wrong gateway = local-only connectivity.",
     h:"Local works, remote fails — what does remote traffic need that local doesn't?",
     m:"'Local OK, world no = gateway.' The gateway is the door out of the subnet."},
    {t:"routing-switching",l:"basic",q:"Security wants only the known PC's MAC address allowed on a lobby switch port, and the port to shut down if another device plugs in. Which feature?",
     c:["Port security with sticky MAC and shutdown violation","DHCP snooping","Storm control","802.1Q trunking"],a:0,
     e:"Port security limits learned MACs per port; sticky learns the first device, and the shutdown violation mode err-disables the port on a mismatch.",
     h:"One known MAC per port, punish strangers.",
     m:"Port security = bouncer with a guest list of MACs."},
    {t:"routing-switching",l:"basic",q:"Two switches are connected by two cables for more bandwidth, but STP blocks one link. How do you use both links safely?",
     c:["Bundle them into an EtherChannel (LACP)","Disable STP","Put each cable in a different VLAN","Use a crossover cable"],a:0,
     e:"EtherChannel bundles parallel links into one logical link, so STP sees a single path and traffic load-balances across members.",
     h:"STP blocks parallel paths unless they look like one link.",
     m:"EtherChannel: many cables, one logical rope."},
    {t:"routing-switching",l:"advanced",q:"CDP keeps logging 'native VLAN mismatch' between two switches and some traffic leaks between VLANs. What must you align?",
     c:["The native (untagged) VLAN on both ends of the trunk","The STP root bridge priority","The VTP domain password","The duplex setting"],a:0,
     e:"Untagged frames are placed in the native VLAN. If ends disagree, untagged traffic lands in different VLANs — a leak and a security issue. Match native VLANs (and consider tagging it).",
     h:"Untagged frames need both ends to agree where they belong.",
     m:"Native VLAN mismatch = mail delivered to the wrong house."},
    {t:"routing-switching",l:"advanced",q:"You add a new switch and the whole network reconverges because it became STP root. How do you control who is root?",
     c:["Lower the bridge priority on the intended root switch","Raise the priority on the intended root","Disable BPDUs on access ports","Set all switches to the same priority"],a:0,
     e:"Lowest bridge ID (priority + MAC) wins root election. Deliberately set a low priority (e.g. 4096) on your core switch so a new switch never hijacks root.",
     h:"Root election: lowest ID wins — make your core the lowest on purpose.",
     m:"'Lowest wins the crown.' Priority 4096 on the core = planned king."},
    {t:"routing-switching",l:"advanced",q:"The default gateway must survive a router failure without reconfiguring 500 PCs. Which design is used?",
     c:["HSRP/VRRP virtual IP shared by two routers","Two default gateways on every PC","A static route on each PC","Anycast DNS"],a:0,
     e:"HSRP/VRRP presents one virtual gateway IP/MAC; if the active router dies, the standby takes over and hosts notice nothing.",
     h:"Hosts point at one IP; two routers stand behind it.",
     m:"HSRP = one virtual door, two doormen."},
    {t:"routing-switching",l:"advanced",q:"Voice calls break up whenever a big backup runs. Which QoS mechanism protects voice packets first?",
     c:["Classify voice (DSCP EF) and give it a strict-priority queue (LLQ)","Increase the MTU","Disable spanning tree on voice VLAN","Use a larger subnet"],a:0,
     e:"Mark voice EF, trust markings, and use low-latency queuing so voice jumps ahead of bulk traffic; police the priority queue to prevent starvation.",
     h:"Voice is small but impatient — it needs the express lane.",
     m:"EF = Express Forwarding: voice gets the ambulance lane."},
    {t:"routing-switching",l:"advanced",q:"An ACL must block host 192.168.1.50 from a server but allow the rest of 192.168.1.0/24. Which wildcard mask matches only that host?",
     c:["0.0.0.0 (host match)","0.0.0.255","255.255.255.0","0.0.0.1"],a:0,
     e:"Wildcard masks are inverted subnet masks: 0 bits must match exactly. 0.0.0.0 matches one host; 0.0.0.255 matches the whole /24.",
     h:"Wildcard 0 = 'must match', 1 = 'don't care'.",
     m:"Wildcard is the subnet mask upside-down: /24 mask 255.255.255.0 → wildcard 0.0.0.255."},
    /* ---------- Extra real-world scenarios: IP Addressing ---------- */
    {t:"ip-addressing",l:"basic",q:"A small office subnet 192.168.10.0/26 — how many usable host addresses, and what is the broadcast?",
     c:["62 hosts, broadcast 192.168.10.63","64 hosts, broadcast 192.168.10.64","62 hosts, broadcast 192.168.10.255","30 hosts, broadcast 192.168.10.31"],a:0,
     e:"/26 leaves 6 host bits: 2^6-2=62 usable. Block size 64, so the subnet runs .0–.63 and .63 is broadcast.",
     h:"Host bits = 32-26 = 6. Block size = 256-192 = 64.",
     m:"Block size first: /26 → blocks of 64 (.0, .64, .128, .192). Broadcast = next block minus 1."},
    {t:"ip-addressing",l:"basic",q:"You ping 127.0.0.1 and it fails. What does that tell you?",
     c:["The local TCP/IP stack itself has a problem","The ISP is down","DNS is misconfigured","The default gateway is wrong"],a:0,
     e:"127.0.0.1 is loopback — traffic never leaves the host. Failure means the local stack/driver, not the network.",
     h:"Loopback tests only your own machine.",
     m:"127.0.0.1 = 'there's no place like home' — it tests yourself."},
    {t:"ip-addressing",l:"basic",q:"Every IPv6 interface automatically has an address starting with fe80:: . What is it used for?",
     c:["Link-local communication on the same segment (neighbors, gateway discovery)","Public internet routing","Multicast streaming","NAT translation"],a:0,
     e:"fe80::/10 link-local addresses are auto-configured on every IPv6 interface and only work on the local link — used for ND, router discovery and next-hop addresses.",
     h:"fe80 = local link only, never routed.",
     m:"fe80 = 'for the local street only' — routers never forward it."},
    {t:"ip-addressing",l:"basic",q:"A traceroute shows hops, then '* * *' for several hops, then the destination replies. What does '* * *' usually mean?",
     c:["Those routers didn't reply to probes (often filtered/rate-limited), but traffic still passes","The connection is broken at that hop","DNS failed","The packet looped forever"],a:0,
     e:"Many routers deprioritize or block ICMP TTL-exceeded replies. If later hops answer, the path works — stars alone don't prove an outage.",
     h:"If the destination answers, the path works.",
     m:"Stars ≠ stop. Silent hops are shy, not dead."},
    {t:"ip-addressing",l:"basic",q:"Home devices use 192.168.1.x but websites see one public IP for the whole house. What makes that possible?",
     c:["NAT/PAT on the router translating private to public using port numbers","DHCP reservations","IPv6 tunneling","Port mirroring"],a:0,
     e:"PAT (NAT overload) maps many private IP:port pairs to one public IP with unique source ports, tracking sessions in a NAT table.",
     h:"Many inside, one outside — ports tell sessions apart.",
     m:"PAT = apartment building: one street address, port = apartment number."},
    {t:"ip-addressing",l:"advanced",q:"You must subnet 10.0.0.0/24 for LANs of 100, 50, 25 and 10 hosts with least waste. Best approach?",
     c:["VLSM: allocate largest first (/25, /26, /27, /28)","Four equal /26 subnets","One /24 for everything","Start with the smallest subnet first"],a:0,
     e:"VLSM sizes each subnet to need. Largest-first prevents fragmentation: 100→/25, 50→/26, 25→/27, 10→/28, all inside the /24.",
     h:"Biggest block first, then fit smaller ones in the gaps.",
     m:"VLSM = pack the suitcase: shoes (big) first, socks in the gaps."},
    {t:"ip-addressing",l:"advanced",q:"A point-to-point WAN link between two routers needs exactly 2 addresses. Which prefix is the classic choice?",
     c:["/30 (2 usable hosts)","/24","/31 is never used","/29"],a:0,
     e:"/30 gives 4 addresses: network, 2 hosts, broadcast — the classic WAN link. (/31 also works on modern gear per RFC 3021, but /30 is the exam classic.)",
     h:"2 hosts needed → 2 host bits → /30.",
     m:"/30 = 2 hosts: 'point-to-point thirty'."},
    {t:"ip-addressing",l:"advanced",q:"Two companies merge and both use 192.168.1.0/24. Their VPN keeps failing to route. Root cause and fix?",
     c:["Overlapping subnets — renumber one side or use NAT between them","MTU too large","DNS suffix mismatch","STP loop across the VPN"],a:0,
     e:"Identical prefixes on both sides make routing ambiguous. Renumber one network (best) or translate with NAT as a temporary bridge.",
     h:"Same addresses on both sides = routers can't tell local from remote.",
     m:"Overlapping subnets = two houses with the same address; mail can't be delivered."},
    {t:"ip-addressing",l:"advanced",q:"A host auto-configures an IPv6 address from the router's prefix plus its MAC-derived ID, with no DHCPv6 server. This is:",
     c:["SLAAC (Stateless Address Autoconfiguration)","APIPA","DHCPv6 stateful","6to4 tunneling"],a:0,
     e:"With SLAAC, routers advertise the prefix (RA) and hosts build their own address (often EUI-64 from MAC or a privacy address).",
     h:"Router advertises prefix; host builds the rest itself.",
     m:"SLAAC = 'self-service addressing': prefix from router, ID from host."},
    {t:"ip-addressing",l:"advanced",q:"Security logs show one internal IP claiming many MAC addresses in ARP replies, intercepting gateway traffic. This attack and switch defense?",
     c:["ARP spoofing/poisoning — Dynamic ARP Inspection (DAI)","DNS poisoning — DNSSEC","DHCP starvation — port security","MAC flooding — storm control"],a:0,
     e:"ARP has no authentication, so attackers forge replies. DAI validates ARP against the DHCP snooping binding table and drops fakes.",
     h:"Forged ARP = man-in-the-middle on the LAN.",
     m:"DAI = bouncer checking ARP claims against the DHCP guest list."},
    /* ---------- Extra real-world scenarios: DNS & DHCP ---------- */
    {t:"dns-dhcp",l:"basic",q:"In DORA, which messages are broadcast and which are unicast (typical home network)?",
     c:["Discover and Request are broadcast; Offer and Ack are usually unicast/broadcast to client","All four are unicast","Only Ack is broadcast","Discover is unicast to the server"],a:0,
     e:"Client broadcasts Discover (it has no IP yet) and Request (announcing its choice); server replies Offer/Ack. Ports: server UDP 67, client UDP 68.",
     h:"Client starts with no address — it must shout.",
     m:"DORA: Discover (shout), Offer, Request (shout), Ack. Client 68, server 67."},
    {t:"dns-dhcp",l:"basic",q:"Email to your domain bounces; the mail servers exist but senders can't find them. Which DNS record is likely missing?",
     c:["MX record pointing to the mail server hostname","A record for www","CNAME for mail","PTR record"],a:0,
     e:"MX records tell sending servers where to deliver mail for a domain, with priority values (lower = preferred).",
     h:"Mail delivery looks up one specific record type.",
     m:"MX = Mail eXchanger. Lower priority number = first choice."},
    {t:"dns-dhcp",l:"basic",q:"www.example.com should always follow example.com wherever it points. Best record setup?",
     c:["CNAME www → example.com","A record copied manually","MX record for www","NS record for www"],a:0,
     e:"A CNAME aliases one name to another, so www inherits the target's address automatically. (CNAMEs can't coexist with other records at the same name.)",
     h:"Alias that follows the target automatically.",
     m:"CNAME = nickname: 'call me by his address'."},
    {t:"dns-dhcp",l:"basic",q:"A printer must always keep 192.168.1.50, but you manage addresses centrally. Best DHCP feature?",
     c:["DHCP reservation binding its MAC to .50","Static IP typed on the printer only","Shorten the lease to 1 hour","Exclude .50 and hope"],a:0,
     e:"Reservations give a known MAC the same IP every lease, keeping central management and avoiding conflicts a manual static IP can cause.",
     h:"Same IP every time, still managed by DHCP.",
     m:"Reservation = reserved parking spot with your plate (MAC) on it."},
    {t:"dns-dhcp",l:"basic",q:"New laptops get 'no IP available' while existing users work fine. The scope is /24 with 200 devices already. Likely cause?",
     c:["DHCP scope exhaustion — pool ran out of addresses","DNS server down","Gateway overloaded","VLAN mismatch"],a:0,
     e:"When every pool address is leased, new clients get nothing (then APIPA). Fix: enlarge scope, shorten leases, or clean stale leases.",
     h:"Existing leases fine, new clients starve.",
     m:"Scope exhaustion = hotel fully booked; new guests get no room."},
    {t:"dns-dhcp",l:"advanced",q:"Attackers flood DHCP with fake MACs to exhaust the pool (DHCP starvation), then offer rogue leases. Switch defenses?",
     c:["Port security (limit MACs per port) + DHCP snooping (trust only server ports)","Disable DHCP","Longer leases","Static ARP everywhere"],a:0,
     e:"Port security caps MACs per access port, stopping starvation; DHCP snooping drops server messages from untrusted ports, stopping rogue servers.",
     h:"Limit fake clients AND block fake servers.",
     m:"Snooping trusts only the real server's port; port security limits fake guests."},
    {t:"dns-dhcp",l:"advanced",q:"A branch DNS server must resolve corp.local via HQ but everything else via the internet. Which feature?",
     c:["Conditional forwarder for corp.local → HQ DNS","Root hints only","Secondary zone for the internet","Hosts file on every PC"],a:0,
     e:"Conditional forwarding sends queries for a specific domain to designated servers, while other names use normal recursion/forwarders.",
     h:"One domain goes one way, the rest another.",
     m:"Conditional forwarder = signpost: 'corp.local → HQ, everything else → internet'."},
    {t:"dns-dhcp",l:"advanced",q:"DNS cache poisoning redirects users to a fake bank site. Which technology cryptographically prevents forged DNS answers?",
     c:["DNSSEC signing and validation","Longer TTLs","DNS over HTTPS alone","Split-horizon DNS"],a:0,
     e:"DNSSEC signs zone data; validating resolvers verify signatures, so forged records fail validation. (DoH/DoT encrypt transport but don't authenticate zone data.)",
     h:"Signatures on the data itself, verified by the resolver.",
     m:"DNSSEC = wax seal on DNS answers; broken seal = forged."},
    {t:"dns-dhcp",l:"advanced",q:"Old workstation records pile up in DNS and names resolve to reused IPs of other machines. What cleans them?",
     c:["DNS scavenging of stale records (with aging)","Zone transfers","Flushing every client cache","Increasing TTL"],a:0,
     e:"Aging/scavenging automatically deletes records not refreshed within the interval, preventing stale-name collisions in dynamic DNS.",
     h:"Automatic cleanup of records nobody refreshed.",
     m:"Scavenging = janitor tossing expired name tags."},
    {t:"dns-dhcp",l:"advanced",q:"VoIP phones on a voice VLAN need to find their call server at boot. Which DHCP options commonly deliver this?",
     c:["Option 66 (TFTP server) / Option 150 (Cisco TFTP)","Option 3 (gateway)","Option 6 (DNS)","Option 15 (domain)"],a:0,
     e:"Phones fetch config/firmware via TFTP: option 66 gives the TFTP server name, Cisco uses option 150 for TFTP server IPs.",
     h:"Phones boot and ask 'where's my config?'",
     m:"66/150 = phone's first call: 'where do I download my config?'" },
    /* ---------- Extra real-world scenarios: Security+ ---------- */
    {t:"security-plus",l:"basic",q:"An employee gets repeated MFA push notifications at 2 AM that they didn't request, then one 'Approve' stops them. What attack is this?",
     c:["MFA fatigue / push bombing — report it, don't approve","Password spraying","SIM swapping","Credential stuffing"],a:0,
     e:"Attackers with a stolen password spam pushes hoping the user approves one. Never approve unexpected pushes; report and reset the password.",
     h:"Attacker already has the password and is begging for approval.",
     m:"MFA fatigue: if you didn't start it, don't approve it — ever."},
    {t:"security-plus",l:"basic",q:"A help-desk caller claiming to be the CEO demands a password reset 'right now, no ticket'. This is:",
     c:["Social engineering (pretexting/authority) — follow verification procedure","A valid VIP exception","Phishing","Shoulder surfing"],a:0,
     e:"Urgency + authority + bypassing process is classic pretexting. Verify identity through approved channels regardless of claimed rank.",
     h:"Urgency and authority are the attacker's tools.",
     m:"'No ticket, no reset' — process beats claimed rank."},
    {t:"security-plus",l:"basic",q:"Which backup strategy survives ransomware that encrypts everything reachable on the network?",
     c:["3-2-1: 3 copies, 2 media types, 1 offsite/offline (immutable)","Backups on the same file server","RAID 1 mirror","Cloud sync folder only"],a:0,
     e:"Offline/immutable copies can't be encrypted by ransomware. RAID and sync replicate encryption too — they aren't backups.",
     h:"At least one copy must be unreachable by the attacker.",
     m:"3-2-1: three copies, two media, one elsewhere. RAID ≠ backup."},
    {t:"security-plus",l:"basic",q:"A long passphrase 'correct-horse-battery-staple' beats 'P@ssw0rd!' mainly because:",
     c:["Length adds far more entropy than a few symbol swaps","Symbols are banned in passphrases","It contains no dictionary words","It never needs changing"],a:0,
     e:"Each added character multiplies combinations. Long passphrases are both stronger and easier to remember than short complex ones; add MFA on top.",
     h:"Length is the strongest ingredient.",
     m:"Long and memorable beats short and cryptic."},
    {t:"security-plus",l:"basic",q:"An unknown USB drive labeled 'Payroll 2026' is found in the parking lot. Correct action?",
     c:["Don't plug it in; hand it to IT/security","Plug it into a spare laptop to check","Plug it in but don't open files","Format it and reuse it"],a:0,
     e:"Baiting with malware USBs is a classic attack; even plugging in can execute payloads (HID emulation). Security can examine it safely.",
     h:"Curiosity is the payload delivery mechanism.",
     m:"Found USB = bait. Hand it over, don't plug it in."},
    {t:"security-plus",l:"advanced",q:"Enterprise Wi-Fi authenticates each user with their own credentials via a RADIUS server. Which standard makes this work?",
     c:["802.1X / WPA2-Enterprise (EAP)","WPA2-PSK","WPS","MAC filtering"],a:0,
     e:"802.1X port-based access control with EAP to RADIUS gives per-user credentials/certificates, revocation, and accounting — unlike one shared PSK.",
     h:"Individual logins to Wi-Fi = RADIUS + EAP.",
     m:"PSK = one shared house key; 802.1X = personal keycard per person."},
    {t:"security-plus",l:"advanced",q:"A user logs in once and accesses email, HR and CRM without re-entering passwords, via signed assertions from an identity provider. This is:",
     c:["SSO with SAML (or OIDC)","Password vaulting","Kerberos constrained delegation only","RADIUS accounting"],a:0,
     e:"Federated SSO: the IdP authenticates once and issues signed SAML assertions/OIDC tokens that service providers trust.",
     h:"One login, many apps, signed tokens.",
     m:"SSO = one wristband for the whole festival."},
    {t:"security-plus",l:"advanced",q:"A certificate was compromised before expiry. How do browsers learn not to trust it quickly?",
     c:["CRL distribution and OCSP revocation checking","Waiting for expiry","DNSSEC","Certificate pinning by users"],a:0,
     e:"CAs publish Certificate Revocation Lists; OCSP lets clients query status in near real time (OCSP stapling improves privacy/performance).",
     h:"Revocation: CRL list or OCSP live check.",
     m:"CRL = published blacklist; OCSP = asking the CA 'still good?' live."},
    {t:"security-plus",l:"advanced",q:"Malware uses certutil.exe and mshta.exe — legitimate Windows tools — to download and run payloads. This technique is called:",
     c:["Living off the land (LOLBins)","Polymorphic packing","Process hollowing only","DLL sideloading only"],a:0,
     e:"LOLBins abuse signed system binaries to blend with normal activity, evading allow-listing. Detection focuses on behavior and command lines.",
     h:"Signed Windows tools doing dirty work.",
     m:"LOLBins: burglar using your own tools so alarms stay quiet."},
    {t:"security-plus",l:"advanced",q:"Correct order of incident response phases (PICERL)?",
     c:["Preparation, Identification, Containment, Eradication, Recovery, Lessons Learned","Containment, Preparation, Recovery, Identification","Eradication, Containment, Identification, Recovery","Identification, Recovery, Containment, Eradication"],a:0,
     e:"PICERL: prepare before incidents, identify scope, contain spread, eradicate cause, recover services, then learn and improve.",
     h:"Contain before eradicate; learn at the end.",
     m:"PICERL: Prepare, Identify, Contain, Eradicate, Recover, Learn."},
    /* ---------- Extra real-world scenarios: CCNA ---------- */
    {t:"ccna",l:"basic",q:"Match the ports: SSH, DNS, DHCP server, HTTPS. Which set is correct?",
     c:["22, 53, 67, 443","23, 53, 68, 443","22, 67, 53, 80","21, 53, 67, 8443"],a:0,
     e:"SSH 22 (Telnet 23), DNS 53, DHCP server 67/client 68, HTTP 80, HTTPS 443 — among the most-tested port facts.",
     h:"Telnet is 23; secure shell is one less.",
     m:"'22 SSH, 53 DNS, 67/68 DHCP, 80/443 web' — chant it."},
    {t:"ccna",l:"basic",q:"You configured a router perfectly, it rebooted overnight, and all changes are gone. What did you forget?",
     c:["copy running-config startup-config","write erase","reload","enable secret"],a:0,
     e:"Changes live in running-config (RAM) until saved to startup-config (NVRAM). Reboot loads startup-config.",
     h:"RAM forgets; NVRAM remembers.",
     m:"'Copy run start' before you part."},
    {t:"ccna",l:"basic",q:"An interface is up/up but no traffic passes and the neighbor sees nothing. 'show interface' shows output queue drops and the cable is 150 m of Cat5e. Likely issue?",
     c:["Ethernet segment exceeds 100 m limit — signal degradation","Wrong VLAN","Duplex auto","MTU too small"],a:0,
     e:"Copper Ethernet segments max at 100 m (90 m horizontal + patch). Beyond that, attenuation/errors kill reliability — add a switch or use fiber.",
     h:"Copper Ethernet has a hard distance limit.",
     m:"100 meters max on copper — 'a football field, no more'."},
    {t:"ccna",l:"basic",q:"Which OSI layer do switches and MAC addresses belong to, and routers/IP?",
     c:["Switch/MAC = Layer 2; Router/IP = Layer 3","Both Layer 3","Switch = Layer 3; Router = Layer 2","MAC = Layer 1; IP = Layer 4"],a:0,
     e:"Layer 2 (Data Link) = frames/MAC/switches; Layer 3 (Network) = packets/IP/routers. Layer 4 = TCP/UDP ports.",
     h:"Frames vs packets.",
     m:"Please Do Not Throw Sausage Pizza Away (Physical→Application). MAC=2, IP=3, ports=4."},
    {t:"ccna",l:"basic",q:"Video streaming tolerates some loss but not delay. Which transport protocol and why?",
     c:["UDP — no retransmission delays, app handles loss","TCP — guaranteed delivery","ICMP — fastest","ARP — local only"],a:0,
     e:"UDP is connectionless with no ACKs/retransmits, ideal for real-time media. TCP's reliability adds delay/jitter when packets are resent.",
     h:"Real-time prefers 'fast and mostly there' over 'perfect but late'.",
     m:"TCP = registered mail (tracked); UDP = postcards (fast, no guarantee)."},
    {t:"ccna",l:"advanced",q:"OSPF chooses between a 1 Gbps path (cost 1) and a 100 Mbps path. With default reference bandwidth 100 Mbps, the fast path cost is:",
     c:["1 (100/1000 rounds below 1, minimum cost is 1) — raise reference-bandwidth for modern links","10","100","0"],a:0,
     e:"Cost = reference BW / interface BW, minimum 1. Default 100 Mbps reference makes ≥100 Mbps links all cost 1; set auto-cost reference-bandwidth 10000+ on modern networks.",
     h:"Cost can't go below 1.",
     m:"OSPF cost = 100 ÷ Mbps. Faster link, lower cost — floor of 1."},
    {t:"ccna",l:"advanced",q:"An extended ACL blocking a server is placed outbound near the destination, wasting bandwidth across the WAN. Best practice?",
     c:["Extended ACLs close to the source; standard ACLs close to the destination","Always place ACLs on the core","Standard ACLs close to source","ACLs only on switch trunks"],a:0,
     e:"Extended ACLs filter precisely (source+destination+port), so drop early near source. Standard ACLs (source only) go near destination to avoid blocking other destinations.",
     h:"Precise filter early; blunt filter late.",
     m:"Extended = early exit; Standard = stop at the door."},
    {t:"ccna",l:"advanced",q:"LACP EtherChannel won't form: one side 'active', other 'passive' is fine, but both sides 'passive' fails because:",
     c:["Passive never initiates LACP negotiation — at least one side must be active","Passive disables the ports","LACP needs a trunk","Speeds must differ"],a:0,
     e:"LACP modes: active initiates, passive only responds. active+passive or active+active form; passive+passive never starts. (PAgP: desirable/auto.)",
     h:"Someone has to speak first.",
     m:"LACP: Active asks, Passive answers. Two shy sides = no channel."},
    {t:"ccna",l:"advanced",q:"HSRP active router returns after failure but traffic stays on the standby. Which setting makes it reclaim the active role?",
     c:["standby preempt","standby priority 0","track interface","virtual MAC change"],a:0,
     e:"Without preempt, a recovered higher-priority router stays standby. Preempt lets it take back active when it returns (often with a delay).",
     h:"Priority alone doesn't reclaim; preempt does.",
     m:"Preempt = 'I'm back, I'll take it from here'."},
    {t:"ccna",l:"advanced",q:"Network automation must encrypt management traffic and authenticate devices; SNMPv2c community strings are flagged. Upgrade to:",
     c:["SNMPv3 with authPriv (authentication + encryption)","SNMPv1","Telnet with ACL","Syslog over UDP"],a:0,
     e:"SNMPv3 authPriv provides user authentication and AES/DES encryption; v1/v2c send community strings in clear text.",
     h:"Only v3 encrypts.",
     m:"SNMPv3 authPriv = authenticated + private. v2c = password on a postcard."},
    /* ---------- Extra real-world scenarios: NOC ---------- */
    {t:"noc",l:"basic",q:"An alert fires: 'Website down'. Users confirm. What is the NOC's first communication step?",
     c:["Acknowledge the alert, open a ticket, and notify stakeholders per runbook","Wait to see if it recovers","Reboot the server immediately","Close the alert as duplicate"],a:0,
     e:"Acknowledge to stop escalation timers, create the incident record, and communicate impact/ETA updates while engineers troubleshoot.",
     h:"Own it visibly before fixing it silently.",
     m:"Ack, ticket, tell — then troubleshoot."},
    {t:"noc",l:"basic",q:"Priority is usually set by combining which two factors?",
     c:["Impact (how many/how badly affected) and urgency (how fast it must be fixed)","Who shouted loudest and time of day","Ticket age and assignee","Vendor and contract value"],a:0,
     e:"ITIL priority = impact × urgency. A single user blocked from payroll at deadline can outrank many users with a cosmetic issue.",
     h:"How big × how soon.",
     m:"Priority = Impact × Urgency."},
    {t:"noc",l:"basic",q:"A change is planned for Sunday 2 AM with rollback steps and approvals. This scheduled period is called:",
     c:["A maintenance/change window","An SLA breach","A freeze exception","Blue-green deployment"],a:0,
     e:"Change windows minimize user impact and ensure staff/rollback are ready. Monitoring is often put in maintenance mode to suppress expected alerts.",
     h:"Planned, approved, low-impact time slot.",
     m:"Change window = surgery scheduled when the patient (business) sleeps."},
    {t:"noc",l:"basic",q:"Backups report 'success' nightly, but a restore test fails. What is the real status of your backups?",
     c:["Unproven — backups only count when restores are verified","Fine, success messages are enough","A monitoring bug","Normal for incremental backups"],a:0,
     e:"Untested backups frequently fail when needed (corruption, missing keys, wrong scope). Regular restore tests are part of backup operations.",
     h:"A backup you can't restore is a rumor.",
     m:"'Backup success' means nothing; 'restore success' means everything."},
    {t:"noc",l:"basic",q:"Which tool checks reachability and path in one go from the NOC jump host?",
     c:["ping for reachability, traceroute/mtr for path and where latency starts","nslookup only","arp -a","netstat"],a:0,
     e:"Ping confirms loss/latency; traceroute/mtr shows each hop so you can see where delay or loss begins (LAN, ISP, remote).",
     h:"Reachability first, then path.",
     m:"Ping asks 'alive?'; traceroute asks 'which road and where's the traffic jam?'"},
    {t:"noc",l:"advanced",q:"MTTR is rising while incident count is flat. What does that tell management?",
     c:["Incidents take longer to restore — investigate process, tooling, or complexity","More incidents are occurring","Monitoring is broken","SLA automatically improves"],a:0,
     e:"Mean Time To Restore measures restoration speed. Rising MTTR with flat volume points to slower diagnosis, staffing, or harder failures.",
     h:"Same number of fires, longer to put out.",
     m:"MTTR = Mean Time To Repair/Restore. MTBF = time between failures."},
    {t:"noc",l:"advanced",q:"A link flaps 40 times an hour, generating 80 alerts. Best NOC handling?",
     c:["Correlate/dedupe into one incident, investigate root cause (optics/cable), consider dampening thresholds","Close each alert manually","Disable monitoring permanently","Escalate every alert to the ISP"],a:0,
     e:"Alert correlation groups flaps into one incident; fix the physical cause. Suppression/dampening prevents storms while keeping visibility.",
     h:"One problem, many alerts — group them.",
     m:"Flapping link = flickering light: fix the wiring, don't log every flicker."},
    {t:"noc",l:"advanced",q:"Disk usage grows 2% per week and is at 80%. Capacity planning says act when?",
     c:["Now — forecast hits 100% in ~10 weeks; expand or clean before it becomes an outage","At 99%","Only after users complain","Never, disks self-clean"],a:0,
     e:"Trending turns surprises into planned work. (100-80)/2 = 10 weeks of runway — order/expand/clean with lead time.",
     h:"Trend line beats threshold alarm.",
     m:"Capacity: act on the forecast, not the fire."},
    {t:"noc",l:"advanced",q:"RTO is 4 hours and RPO is 1 hour for email. What do they commit you to?",
     c:["Restore service within 4 hours; lose at most 1 hour of data","Backups every 4 hours; restore in 1 hour","99.9% uptime; 1 hour maintenance","Respond in 4 hours; resolve in 1 hour"],a:0,
     e:"RTO = max downtime to restore service. RPO = max data loss window, driving backup/replication frequency (≤1 hour here).",
     h:"RTO = time to be back; RPO = data you may lose.",
     m:"RTO: Recovery Time. RPO: Recovery Point (how far back)."},
    {t:"noc",l:"advanced",q:"After a major outage, the review focuses on timeline, contributing factors and action items — not blame. This is:",
     c:["A blameless post-incident review / postmortem","A disciplinary hearing","An SLA credit negotiation","A change freeze"],a:0,
     e:"Blameless PIRs surface systemic causes and tracked improvements; blame suppresses the honesty needed to prevent repeats.",
     h:"Fix systems, not people.",
     m:"Postmortem asks 'what failed?' not 'who failed?'"},
    /* ---------- Extra real-world scenarios: SOC ---------- */
    {t:"soc",l:"basic",q:"An employee clicked a phishing link but didn't enter credentials. Best SOC guidance?",
     c:["Report it, preserve the email/headers, scan the endpoint, hunt for similar mail","Ignore it since no password was typed","Delete the email everywhere silently","Reset only the email password"],a:0,
     e:"Clicks can still deliver malware or fingerprint the host. Preserve evidence, check the endpoint, and purge the campaign from other mailboxes.",
     h:"Clicked ≠ safe. Evidence first, then hunt.",
     m:"Report, preserve, scan, purge — in that order."},
    {t:"soc",l:"basic",q:"Which is an Indicator of Compromise (IOC) you would hunt for across the fleet?",
     c:["A malicious file hash, C2 domain, or attacker IP","A user's job title","A patch level report","A backup schedule"],a:0,
     e:"IOCs are artifacts of intrusion: hashes, domains, IPs, URLs, registry keys, mutexes. Hunt them everywhere to find full scope.",
     h:"Artifacts the attacker left behind.",
     m:"IOC = fingerprints at the crime scene: hash, domain, IP."},
    {t:"soc",l:"basic",q:"EDR quarantined malware on one PC. Why not just close the alert?",
     c:["Check how it got in, whether it ran, and hunt for the same IOC on other hosts","Quarantine always means fully clean","Only servers matter","AV alerts are always false positives"],a:0,
     e:"Quarantine is containment of one file, not proof of scope. Determine entry vector, execution, persistence, and fleet-wide presence.",
     h:"One quarantined file ≠ incident over.",
     m:"Quarantine stops the bullet; you still find the shooter and other targets."},
    {t:"soc",l:"basic",q:"Logs show thousands of password guesses against ONE account from one IP. This is:",
     c:["Brute force (vs password spraying = few guesses across many accounts)","Password spraying","Credential stuffing","Pass-the-hash"],a:0,
     e:"Brute force hammers one account; spraying tries 1-2 common passwords across many accounts to avoid lockouts; stuffing replays breached credential pairs.",
     h:"One account, many passwords.",
     m:"Brute = one door, many keys. Spray = many doors, one common key."},
    {t:"soc",l:"basic",q:"A 'false positive' in the SOC means:",
     c:["An alert fired but the activity was benign","Malware was missed","The SIEM is down","A user reported phishing"],a:0,
     e:"False positives waste analyst time; tuning rules and allow-listing known-good behavior reduces them without blinding detection. Missed malware = false negative.",
     h:"Alert cried wolf.",
     m:"False positive = wolf alarm, no wolf. False negative = wolf, no alarm."},
    {t:"soc",l:"advanced",q:"A workstation makes small HTTPS requests to a rare domain every 60s ±2s, 24/7, even when idle. Most likely:",
     c:["C2 beaconing with low jitter — isolate and hunt","Windows Update","A user refreshing a dashboard","DNS prefetching"],a:0,
     e:"Regular-interval small payloads to rare infrastructure are classic command-and-control beacons. Check process, parent, and other hosts contacting it.",
     h:"Machine-regular timing, tiny payloads, rare destination.",
     m:"Beacon = lighthouse blink: same interval, same destination."},
    {t:"soc",l:"advanced",q:"Attackers dump credentials from LSASS memory on a server. Which Windows protection helps most?",
     c:["Credential Guard / LSA protection (RunAsPPL)","Disabling the firewall","Longer passwords only","Renaming the admin account"],a:0,
     e:"Credential Guard isolates secrets in a virtualization-based container; LSA protection blocks unsigned code injecting into LSASS. Also tier admin accounts.",
     h:"Protect the credential vault process itself.",
     m:"LSASS holds the keys; Credential Guard puts them in a safe."},
    {t:"soc",l:"advanced",q:"After initial access, an attacker moves from a workstation to a file server using stolen admin creds over SMB/RDP. This MITRE tactic is:",
     c:["Lateral Movement","Persistence","Reconnaissance","Exfiltration"],a:0,
     e:"Lateral Movement covers techniques to spread through the network (remote services, pass-the-hash, RDP). Segment and tier credentials to slow it.",
     h:"Spreading sideways inside the network.",
     m:"ATT&CK: get in (Initial Access), stay in (Persistence), spread (Lateral), steal out (Exfil)."},
    {t:"soc",l:"advanced",q:"Large TXT DNS queries to a single external domain encode files leaving the network. This is:",
     c:["DNS tunneling/exfiltration — block, inspect DNS logs, find the process","Normal DNSSEC validation","CDN traffic","DHCP relay"],a:0,
     e:"Attackers encode data in subdomain labels/TXT responses to bypass controls. Monitor query length/volume, force internal resolvers, block direct external DNS.",
     h:"Data hiding inside DNS questions.",
     m:"DNS tunnel = smuggling letters inside address labels."},
    {t:"soc",l:"advanced",q:"Before wiping a compromised server for rebuild, what must the SOC preserve and why?",
     c:["Forensic image/logs and chain of custody — evidence for scope, legal and lessons","Only the hostname","Nothing, speed matters most","User documents only"],a:0,
     e:"Wiping destroys evidence of entry, scope and data theft. Image first (or capture volatile data/logs), document custody, then rebuild from known-good media.",
     h:"Evidence before eradication.",
     m:"Image first, wipe second — you can't investigate ashes."}
  ];

  /* Hints + memory tricks for the original 70 questions (same order). */
  const NOTES = [
    ["Layer 2 device, Layer 2 address.","Switch = MAC, Router = IP."],
    ["Between networks, not within one.","Router = border crossing between networks."],
    ["Frame goes to gateway; packet still addressed to server.","MAC changes every hop; IP stays end-to-end."],
    ["Broadcasts stop at which device?","Routers stop broadcasts; switches flood them."],
    ["Unknown destination = shout to everyone in the VLAN.","Unknown unicast floods; known unicast forwards."],
    ["Most specific prefix wins first.","Longest prefix = most detailed address wins."],
    ["Lower AD = more trusted.","AD: connected 0, static 1, OSPF 110. Lower wins."],
    ["Only one state passes user traffic.","Forwarding forwards; Blocking just listens."],
    ["Access port untagged in, trunk tagged out.","802.1Q tag = VLAN name tag on trunks."],
    ["Stuck mid-negotiation exchanging databases.","EXSTART stall → check MTU."],
    ["172.16–172.31 is private; 172.32 is public.","Private: 10, 172.16-31, 192.168."],
    ["169.254 = self-assigned when DHCP fails.","APIPA 169.254 = 'DHCP didn't answer'."],
    ["2^8 minus network and broadcast.","/24 = 254 hosts. Minus 2, always (classic)."],
    ["/24 in dotted decimal.","255.255.255.0 = three full octets."],
    ["All host bits set to 1.","Broadcast = last address in the block."],
    ["Block size for /26 is 64; find the block containing .40.","Blocks of 64: .0, .64, .128, .192."],
    ["Need 2^9=512 addresses → 9 host bits.","500 hosts → /23 (510 usable)."],
    ["Wildcard = invert the mask.","/27 mask .224 → wildcard .31."],
    ["/25 splits at .128; .100 and .200 are in different halves.","/25 blocks: .0-.127 and .128-.255."],
    ["Ports distinguish sessions sharing one IP.","PAT = one IP, many ports."],
    ["Name lookups, UDP mostly, sometimes TCP.","DNS = 53. DHCP = 67/68."],
    ["Discover, Offer, Request, Ack.","DORA: client shouts, server offers, client requests, server acks."],
    ["A = IPv4, AAAA = IPv6.","A has 4 letters? No — AAAA = IPv6 (4x longer address)."],
    ["Numbers work, names fail.","Ping IP OK + name fail = DNS. Always."],
    ["Gateway, DNS, mask come with the lease.","DHCP gives IP + mask + gateway + DNS."],
    ["Broadcasts don't cross VLANs without a relay.","ip helper-address relays DHCP across VLANs."],
    ["Old answer cached until TTL expires.","DNS change + old result = cache/TTL."],
    ["Trust only the real server's port.","DHCP snooping: trusted vs untrusted ports."],
    ["SPF lists authorized senders; DKIM signs; DMARC enforces.","SPF = who may send; DKIM = signature; DMARC = policy."],
    ["T1 at 50%: unicast renew to the original server.","50% unicast renew; 87.5% broadcast rebind."],
    ["Two different factor types.","Know + Have + Are. Two passwords = one factor."],
    ["Don't click; report through official channel.","Urgency + login link = phishing until proven otherwise."],
    ["Newest home standard with SAE handshake.","WPA3 > WPA2 > WPA > WEP (broken)."],
    ["Only the access the job needs.","Least privilege = minimum keys for the job."],
    ["Isolate first, investigate second.","Ransomware: disconnect network, don't power off (evidence)."],
    ["Few tries, many usernames.","Spray = many doors, one key."],
    ["Fake gateway MAC = man in the middle.","ARP spoofing → DAI defense."],
    ["Watch query size/volume; force internal resolvers.","DNS exfil hides in long subdomains."],
    ["Verify every request, trust no location.","Zero Trust: never trust, always verify."],
    ["Integrity proven; source trust is separate.","Hash match = file unchanged, not 'file is safe'."],
    ["show ip route — codes C, S, O, D.","C=connected, S=static, O=OSPF, D=EIGRP."],
    ["Which port a MAC lives on.","MAC table = phone book of ports."],
    ["Interfaces start shut down on routers.","no shutdown = wake the interface up."],
    ["fe80:: on every IPv6 interface.","Link-local fe80 = local street only."],
    ["Encrypted vs cleartext remote shell.","SSH 22 encrypted; Telnet 23 cleartext."],
    ["Bandwidth-based; faster = lower cost.","OSPF cost = reference ÷ bandwidth."],
    ["Standard ACL sees source only.","Standard = source; Extended = source+dest+port."],
    ["Bandwidth + redundancy, no STP blocking.","EtherChannel: many cables, one logical link."],
    ["Virtual gateway IP survives router failure.","HSRP = one virtual door, two doormen."],
    ["GET retrieves; POST creates; PUT updates; DELETE removes.","GET = read-only retrieval."],
    ["Power, link, recent changes first.","Unreachable: check power/link/change before deep dive."],
    ["Uptime/response commitments with penalties.","SLA = promised service level in writing."],
    ["Up but degraded is still an incident.","Latency jump = degradation, not 'fine'."],
    ["Future you needs the timeline.","Ticket = memory for the next engineer."],
    ["CRC errors and flapping = physical layer.","Errors + flaps = cable/optics (Layer 1)."],
    ["Logs, timers, interface errors, ISP notices.","Flapping BGP: collect evidence before calling ISP."],
    ["Restore known-good config from backup.","Rollback beats debugging under pressure."],
    ["QoS/prioritize, schedule backups, add bandwidth.","95% + drops = congestion; QoS protects critical traffic."],
    ["One region only = path/provider issue, not your LAN.","Scope the fault: one region ≠ your network."],
    ["Learn and prevent recurrence.","PIR = fix systems, not blame people."],
    ["Collect, correlate, alert on logs centrally.","SIEM = security log brain."],
    ["Verify scope; hunt same IOC elsewhere.","Quarantined ≠ closed. Check entry + spread."],
    ["Alert fired, activity benign.","False positive = cried wolf."],
    ["Windows Security event log (4624/4625).","4624 = logon success; 4625 = failure."],
    ["Hashes, domains, IPs, URLs.","IOC = attacker fingerprints."],
    ["Office spawning PowerShell downloading = macro malware.","Word → PowerShell → download = red flag chain."],
    ["Regular small callbacks = C2.","Beacon = lighthouse blink to C2."],
    ["Impossible travel = likely credential theft.","Two countries, 30 min = compromised account."],
    ["Stay in after reboot/logoff.","Persistence = attacker's spare key."],
    ["Image and preserve before rebuild.","Image first, wipe second."]
  ];
  QUESTIONS.forEach((q, i) => { if (!q.h && NOTES[i]) { q.h = NOTES[i][0]; q.m = NOTES[i][1]; } });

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
      (q.h ? `<p><button class="link-btn" id="quiz-hint">💡 Show hint</button></p>
              <p class="practice-hint hidden" id="quiz-hint-text">💡 ${esc(q.h)}</p>` : "") +
      `<div class="practice-feedback" aria-live="polite"></div>`;
    $("practice-body").querySelectorAll("[data-choice]").forEach(btn =>
      btn.addEventListener("click", () => answerQuestion(q, btn)));
    const hintBtn = $("quiz-hint");
    if (hintBtn) hintBtn.addEventListener("click", () => {
      $("quiz-hint-text").classList.remove("hidden"); hintBtn.classList.add("hidden");
    });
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
      (q.m ? `<p class="practice-trick">🧠 <strong>Memory trick:</strong> ${esc(q.m)}</p>` : "") +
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
    examHistory = {taken:0, best:0, last:null};
    saveProgress(); saveExamHistory(); renderStats(); renderExamStats(); renderMode();
  });

  /* ----- Timed Exam (separate tab, real-exam rules) ----- */
  let examHistory;
  try { examHistory = JSON.parse(localStorage.getItem("noc-exam-v1")) || null; } catch (e) { examHistory = null; }
  if (!examHistory || typeof examHistory !== "object") examHistory = {taken:0, best:0, last:null};
  const saveExamHistory = () => { try { localStorage.setItem("noc-exam-v1", JSON.stringify(examHistory)); } catch (e) {} };
  function renderExamStats() {
    $("exam-stats").innerHTML =
      `<span>Exams taken <strong>${examHistory.taken}</strong></span>` +
      `<span>Best score <strong>${examHistory.best}%</strong></span>` +
      (examHistory.last !== null ? `<span>Last <strong>${examHistory.last}%</strong></span>` : "");
  }
  let exam = null, examTimer = null;
  const fmtTime = sec => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  function stopExamTimer() { if (examTimer) { clearInterval(examTimer); examTimer = null; } }
  function startExam() {
    const track = $("exam-track").value, level = $("exam-level").value;
    const count = parseInt($("exam-count").value, 10);
    const pace = parseInt($("exam-pace").value, 10);
    const pool = QUESTIONS.filter(q =>
      (track === "all" || q.t === track) && (level === "all" || q.l === level));
    if (!pool.length) { $("exam-body").innerHTML = "<p class='muted'>No questions match. Try All tracks.</p>"; return; }
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    exam = {
      items: picked.map(q => ({q, order: shuffle(q.c.map((text, i) => ({text, ok: i === q.a}))),
                                picked: -1, flagged: false})),
      index: 0, secondsLeft: picked.length * pace, totalSeconds: picked.length * pace, done: false
    };
    stopExamTimer();
    examTimer = setInterval(() => {
      if (!exam || exam.done) return;
      exam.secondsLeft--;
      const el = $("exam-timer");
      if (el) { el.textContent = "⏱️ " + fmtTime(Math.max(0, exam.secondsLeft));
                el.classList.toggle("low", exam.secondsLeft <= 60); }
      if (exam.secondsLeft <= 0) submitExam(true);
    }, 1000);
    showExamQuestion();
  }
  function showExamQuestion() {
    const item = exam.items[exam.index], q = item.q;
    const answered = exam.items.filter(i => i.picked >= 0).length;
    $("exam-body").innerHTML =
      `<div class="exam-bar"><span class="exam-timer ${exam.secondsLeft <= 60 ? "low" : ""}" id="exam-timer">⏱️ ${fmtTime(Math.max(0, exam.secondsLeft))}</span>` +
      `<span>Question <strong>${exam.index + 1} of ${exam.items.length}</strong></span>` +
      `<span class="muted">Answered ${answered}/${exam.items.length}</span>` +
      `<button id="exam-flag" class="link-btn">${item.flagged ? "🚩 Flagged" : "⚑ Flag for review"}</button></div>` +
      `<div class="exam-nav">${exam.items.map((it, i) =>
        `<button data-exam-nav="${i}" class="${i === exam.index ? "current" : ""} ${it.picked >= 0 ? "answered" : ""} ${it.flagged ? "flagged" : ""}">${i + 1}</button>`).join("")}</div>` +
      metaTags(q.t, q.l) +
      `<p class="practice-question">${esc(q.q)}</p>` +
      `<div class="practice-choices">${item.order.map((c, i) =>
        `<button data-exam-choice="${i}" class="${item.picked === i ? "selected" : ""}">${esc(c.text)}</button>`).join("")}</div>` +
      `<div class="practice-modes" style="margin-top:.9rem">
         <button id="exam-prev" ${exam.index === 0 ? "disabled" : ""}>← Previous</button>
         <button id="exam-next" ${exam.index >= exam.items.length - 1 ? "disabled" : ""}>Next →</button>
         <button id="exam-submit">✔ Submit exam</button>
       </div>`;
    $("exam-body").querySelectorAll("[data-exam-choice]").forEach(btn =>
      btn.addEventListener("click", () => { item.picked = parseInt(btn.dataset.examChoice, 10); showExamQuestion(); }));
    $("exam-body").querySelectorAll("[data-exam-nav]").forEach(btn =>
      btn.addEventListener("click", () => { exam.index = parseInt(btn.dataset.examNav, 10); showExamQuestion(); }));
    $("exam-flag").addEventListener("click", () => { item.flagged = !item.flagged; showExamQuestion(); });
    const prev = $("exam-prev"), next = $("exam-next");
    if (prev) prev.addEventListener("click", () => { exam.index--; showExamQuestion(); });
    if (next) next.addEventListener("click", () => { exam.index++; showExamQuestion(); });
    $("exam-submit").addEventListener("click", () => {
      const un = exam.items.filter(i => i.picked < 0).length;
      if (un && !window.confirm(`You have ${un} unanswered question(s). Submit anyway?`)) return;
      submitExam(false);
    });
  }
  function submitExam(timedOut) {
    if (!exam || exam.done) return;
    exam.done = true; stopExamTimer();
    let correct = 0; const byTrack = {};
    exam.items.forEach(item => {
      const ok = item.picked >= 0 && item.order[item.picked].ok;
      if (ok) correct++;
      const t = byTrack[item.q.t] || (byTrack[item.q.t] = {n:0, ok:0});
      t.n++; if (ok) t.ok++;
      recordResult(item.q.t, ok);
    });
    const pct = Math.round(correct / exam.items.length * 100);
    const used = exam.totalSeconds - Math.max(0, exam.secondsLeft);
    examHistory.taken++; examHistory.last = pct;
    examHistory.best = Math.max(examHistory.best, pct);
    saveExamHistory(); renderExamStats();
    const passed = pct >= 70;
    $("exam-body").innerHTML =
      `<p style="font-size:1.3rem"><strong class="${passed ? "good" : "bad"}">${passed ? "🎉 PASS" : "📚 Not yet — keep practicing"}</strong>
       — ${correct}/${exam.items.length} correct (${pct}%)</p>` +
      `<p class="muted">${timedOut ? "⏰ Time expired — auto-submitted. " : ""}Time used ${fmtTime(used)} of ${fmtTime(exam.totalSeconds)} · Passing score 70% · Best ${examHistory.best}%</p>` +
      `<p>${Object.keys(byTrack).map(t =>
        `<span class="practice-tag">${esc(TRACKS[t])}: ${byTrack[t].ok}/${byTrack[t].n}</span>`).join(" ")}</p>` +
      `<div class="practice-modes"><button id="exam-again">↻ New exam</button></div>` +
      `<h3>Review — explanations, hints &amp; memory tricks</h3>` +
      exam.items.map((item, i) => {
        const q = item.q, ok = item.picked >= 0 && item.order[item.picked].ok;
        const yours = item.picked >= 0 ? item.order[item.picked].text : "(no answer)";
        return `<div class="exam-review">${metaTags(q.t, q.l)}
          <p class="practice-question">${i + 1}. ${esc(q.q)} ${item.flagged ? "🚩" : ""}</p>
          <p><strong class="${ok ? "good" : "bad"}">${ok ? "✅ Correct" : "❌ Incorrect"}</strong> — your answer: ${esc(yours)}</p>
          ${ok ? "" : `<p>Correct answer: <strong>${esc(q.c[q.a])}</strong></p>`}
          <p>${esc(q.e)}</p>
          ${q.h ? `<p class="practice-hint">💡 <strong>Hint:</strong> ${esc(q.h)}</p>` : ""}
          ${q.m ? `<p class="practice-trick">🧠 <strong>Memory trick:</strong> ${esc(q.m)}</p>` : ""}
        </div>`;
      }).join("");
    $("exam-again").addEventListener("click", startExam);
    exam = null;
  }
  document.querySelectorAll(".lab-tabs [data-lab]").forEach(btn =>
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lab-tabs [data-lab]").forEach(b =>
        b.classList.toggle("active", b === btn));
      const showExam = btn.dataset.lab === "exam";
      $("practice-lab").classList.toggle("hidden", showExam);
      $("exam-panel").classList.toggle("hidden", !showExam);
    }));
  $("exam-start").addEventListener("click", startExam);
  renderExamStats();

  renderStats();
  renderMode();
})();
