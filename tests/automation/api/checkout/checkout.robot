*** Settings ***
Documentation     POST /api/v1/checkout (feature: Platform API, REQ-011 server side, REQ-018): the Worker creates the
...               one-time Razorpay order for a report unlock at the server price (pay per report: no subscriptions). Razorpay is a scripted fake (api-bridge.mjs).
...               Test cases: fragment tests/cases/fragments/api.json.
Resource          ../../resources/api-android.resource
Test Tags         api    checkout

*** Test Cases ***
TC-A-CHK-001 Report-unlock INR checkout creates a one-time order at the server price ₹19 even when the client sends another amount
    [Tags]    sanity    regression    integration    P1
    ${r}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR", "amount": 100}    order_created
    Log API Result    ${r}
    Should Be Equal As Integers    ${r}[status]    200
    ${expected}=    Evaluate    {"provider": "razorpay", "keyId": $r["keyId"], "plan": "pro_report", "currency": "INR", "amount": 1900, "orderId": "${ORDER}", "name": "Finealth", "description": "Finealth Pro report unlock (1 hour)"}
    Should Be Equal    ${r}[json]    ${expected}
    ${o}=    Upstream Calls    ${r}    POST    /orders
    Length Should Be    ${o}    1
    Should Be Equal    ${o}[0][auth]    razorpay-basic-ok
    Should Be Equal As Integers    ${o}[0][body][amount]    1900
    Should Be Equal    ${o}[0][body][currency]    INR
    Should Be Equal    ${o}[0][body][notes][product]    finealth
    Should Be Equal    ${o}[0][body][notes][plan]    pro_report
    Should Match Regexp    ${o}[0][body][receipt]    ^fh-[0-9a-f]{24}$
    Nothing Leaked    ${r}

TC-A-CHK-002 Report-unlock USD checkout is 99 cents (US$0.99)
    [Tags]    regression    integration    P2
    ${r}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "USD"}    order_created
    Should Be Equal As Integers    ${r}[status]    200
    Should Be Equal As Integers    ${r}[json][amount]    99
    Should Be Equal    ${r}[json][currency]    USD
    ${o}=    Upstream Calls    ${r}    POST    /orders
    Should Be Equal As Integers    ${o}[0][body][amount]    99
    Should Be Equal    ${o}[0][body][currency]    USD

TC-A-CHK-003 Retired plans cannot be bought: yearly, lifetime and monthly answer 400 and create no subscription or order
    [Tags]    sanity    regression    P1
    FOR    ${plan}    IN    pro_yearly    pro_lifetime    pro_monthly
        ${r}=    Call API    POST    /api/v1/checkout    {"plan": "${plan}", "currency": "INR"}    sub_created
        API Error Should Be    ${r}    400    invalid_request    Choose a plan: pro_report.
        No Upstream Calls    ${r}
    END

TC-A-CHK-004 No subscription is ever created: a report checkout only calls POST /orders
    [Tags]    regression    P2
    ${r}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR"}    order_created
    Should Be Equal As Integers    ${r}[status]    200
    ${s}=    Upstream Calls    ${r}    POST    /subscriptions
    Length Should Be    ${s}    0
    Should Not Contain    ${r}[json]    subscriptionId

TC-A-CHK-005 Missing Razorpay key id, secret or signing key answers 503 without calling Razorpay
    [Tags]    regression    P1
    FOR    ${over}    IN    {"RAZORPAY_KEY_ID": null}    {"RAZORPAY_KEY_SECRET": null}    {"RAZORPAY_KEY_ID": "<razorpay-key-id>"}    {"LICENCE_SIGNING_KEY": null}
        ${r}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR"}    order_created    env=${over}
        API Error Should Be    ${r}    503    unavailable
        No Upstream Calls    ${r}
    END

TC-A-CHK-006 Unknown plan, unsupported currency, monthly or an empty body is refused with 400
    [Tags]    regression    P2
    FOR    ${body}    IN    {"plan": "gold", "currency": "INR"}    {"plan": "pro_report", "currency": "EUR"}    {"plan": "pro_monthly", "currency": "INR"}    {}
        ${r}=    Call API    POST    /api/v1/checkout    ${body}    order_created
        API Error Should Be    ${r}    400    invalid_request
        No Upstream Calls    ${r}
    END

TC-A-CHK-007 Kill switch "checkout" pauses buying with 503 while licence verify keeps working
    [Tags]    regression    integration    P2
    ${r}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR"}    lifetime_captured    env={"KILL_SWITCHES": "foo, checkout"}
    API Error Should Be    ${r}    503    unavailable    ${PAUSED}
    No Upstream Calls    ${r}
    ${v}=    Call API    POST    /api/v1/licence/verify    {"key": "${PAY}"}    lifetime_captured    env={"KILL_SWITCHES": "foo, checkout"}
    Token Should Be    ${v}    pro_lifetime
    ${x}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR"}    lifetime_captured    env={"KILL_SWITCHES": "checkoutx"}
    Should Be Equal As Integers    ${x}[status]    200

TC-A-CHK-008 Razorpay 500, 401 or a network failure on create answers 503, sends the order once and logs the upstream status
    [Tags]    regression    integration    P1
    FOR    ${sc}    ${code}    IN    razorpay_5xx    500    razorpay_401    401
        ${r}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR"}    ${sc}
        API Error Should Be    ${r}    503    unavailable
        Length Should Be    ${r}[upstream]    1    No retry on create (no duplicate orders)
        Logs Should Contain Event    ${r}    upstream_error    "upstream":${code}
    END
    ${n}=    Call API    POST    /api/v1/checkout    {"plan": "pro_report", "currency": "INR"}    network_down
    API Error Should Be    ${n}    503    unavailable
