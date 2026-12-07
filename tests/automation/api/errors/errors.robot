*** Settings ***
Documentation     POST /api/v1/errors (feature: Platform API, REQ-018): client error reports keep only allowlisted
...               diagnostic fields. Test cases: fragment tests/cases/fragments/api.json.
Resource          ../../resources/api-android.resource
Test Tags         api    errors

*** Test Cases ***
TC-A-ERR-001 An error report is accepted with 204 and logs only allowlisted diagnostics
    [Tags]    regression    P1
    ${body}=    Catenate    SEPARATOR=
    ...    {"platform":"web","message":"A planner input could not be read",
    ...    "stack":"Example client stack","release":"web@1.2.3","route":"/health-check/?section=debt"}
    ${r}=    Call API    POST    /api/v1/errors    ${body}
    Log API Result    ${r}
    Should Be Equal As Integers    ${r}[status]    204
    ${lines}=    Logs Should Contain Event    ${r}    client_error
    ${j}=    Evaluate    json.loads($lines[0])    json
    Should Be Equal    ${j}[platform]    web
    Should Be Equal    ${j}[route]    /health-check
    ${keys}=    Evaluate    sorted($j)
    ${expected}=    Create List    evt    platform    route    t
    Should Be Equal    ${keys}    ${expected}

TC-A-ERR-002 Reports over 4 KB get 413 and an unknown platform gets 400
    [Tags]    regression    P2
    ${big}=    Evaluate    '{"platform": "web", "message": "' + 'x' * 5000 + '"}'
    ${r}=    Call API    POST    /api/v1/errors    ${big}
    Should Be Equal As Integers    ${r}[status]    413
    ${p}=    Call API    POST    /api/v1/errors    {"platform": "desktop", "message": "x"}
    Should Be Equal As Integers    ${p}[status]    400

TC-A-ERR-003 The legacy url field is accepted and only its path is kept
    [Tags]    regression    P3
    ${r}=    Call API    POST    /api/v1/errors    {"platform": "web", "message": "boom", "url": "https://finealth.app/pro?k=1"}
    Should Be Equal As Integers    ${r}[status]    204
    ${lines}=    Logs Should Contain Event    ${r}    client_error
    ${j}=    Evaluate    json.loads($lines[0])    json
    Should Be Equal    ${j}[route]    /pro
    Should Not Contain    ${lines}[0]    k=1
